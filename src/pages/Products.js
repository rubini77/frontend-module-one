import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Alert, Spinner } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { setProducts } from '../redux/slices/productsSlice';
import { addToCart } from '../redux/slices/cartSlice'; // ADDED THIS IMPORT
import { addToCartWithSync } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
import { productsAPI } from '../services/api';

const Products = () => {
  const dispatch = useDispatch();
  const { products } = useSelector(state => state.products);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [filteredProducts, setFilteredProducts] = useState([]);

  const categories = [
    { value: 'ALL', label: 'All Categories' },
    { value: 'FRUITS', label: 'Fruits' },
    { value: 'NUTS', label: 'Nuts' },
    { value: 'VEGETABLES', label: 'Vegetables' }
  ];
  const { isAdmin } = useSelector(state => state.auth);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, selectedCategory]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsAPI.getAllProducts();
      dispatch(setProducts(response));
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setError('Failed to load products. Please try again later.');
      dispatch(showToast({
        message: 'Failed to load products!',
        type: 'error'
      }));
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    setFilteredProducts(filtered);
  };

  // UPDATED THIS FUNCTION
  const handleAddToCart = (product) => {
    dispatch(addToCartWithSync(product));
    dispatch(showToast({
      message: `${product.productName} added to cart!`,
      type: 'success'
    }));
  };

  const getDiscountBadge = (product) => {
    if (product.discount > 0) {
      return (
        <Badge bg="danger" className="position-absolute top-0 start-0 m-2">
          {product.discount}% OFF
        </Badge>
      );
    }
    return null;
  };

  const getOriginalPrice = (product) => {
    if (product.discount > 0) {
      return (
        <div className="text-muted text-decoration-line-through small">
          Rs.{product.price}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status" variant="success" className="me-2" />
        <span>Loading products...</span>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger" className="text-center">
          <h4>Oops! Something went wrong</h4>
          <p>{error}</p>
          <Button variant="primary" onClick={fetchProducts}>
            Try Again
          </Button>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      {/* Header Section */}
      <div className="text-center mb-5">
        <h1 className="text-success mb-3">Our Organic Products</h1>
        <p className="lead text-muted">
          Fresh, natural, and delivered with care. Explore our wide range of organic products.
        </p>
      </div>

      {/* Search and Filter Section */}
      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <Form.Control
              type="text"
              placeholder="Search products by name, brand, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group>
            <Form.Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>

      {/* Results Count */}
      <div className="mb-3">
        <p className="text-muted">
          Showing {filteredProducts.length} of {products.length} products
          {searchTerm && ` for "${searchTerm}"`}
          {selectedCategory !== 'ALL' && ` in ${categories.find(c => c.value === selectedCategory)?.label}`}
        </p>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <Alert variant="info" className="text-center">
          <h4>No products found</h4>
          <p>Try adjusting your search or filter criteria.</p>
        </Alert>
      ) : (
        <Row>
          {filteredProducts.map(product => (
            <Col key={product.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
              <Card className="h-100 product-card shadow-sm">
                <div className="position-relative">
                  <Card.Img
                    variant="top"
                    src={`${process.env.REACT_APP_API_URL}/public/get-product-image/${product.image}`}
                    alt={product.productName}
                    style={{ height: '200px', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.src = '/placeholder-image.png';
                    }}
                  />
                  {getDiscountBadge(product)}
                  <Badge bg="secondary" className="position-absolute top-0 end-0 m-2">
                    {product.category}
                  </Badge>
                </div>

                <Card.Body className="d-flex flex-column">
                  <Card.Title className="h6" style={{ minHeight: '40px' }}>
                    {product.productName}
                  </Card.Title>

                  <Card.Text className="text-muted small mb-2">
                    Brand: {product.brandName}
                  </Card.Text>

                  <div className="mt-auto">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div>
                        <span className="h5 text-success mb-0">Rs.{product.specialPrice}</span>
                        {getOriginalPrice(product)}
                      </div>
                      <Badge bg={product.quantity > 0 ? 'success' : 'danger'}>
                        {product.quantity > 0 ? 'In Stock' : 'Out of Stock'}
                      </Badge>
                    </div>

                    <Button
                      variant="success"
                      size="sm"
                      className="w-100"
                      onClick={() => handleAddToCart(product)}
                      disabled={product.quantity === 0 || isAdmin} // Disable for admins
                    >
                      {isAdmin ? 'Admin View' : (product.quantity > 0 ? 'Add to Cart' : 'Out of Stock')}
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Additional Info Section */}
      {filteredProducts.length > 0 && (
        <Row className="mt-5">
          <Col className="text-center">
            <Card className="bg-light border-0">
              <Card.Body>
                <h5 className="text-success">Why Choose Our Organic Products?</h5>
                <Row className="mt-3">
                  <Col md={4}>
                    <div className="text-center">
                      <div className="text-success h4">🌱</div>
                      <h6>100% Organic</h6>
                      <p className="small text-muted">Certified organic products grown naturally</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center">
                      <div className="text-success h4">🚚</div>
                      <h6>Fast Delivery</h6>
                      <p className="small text-muted">Fresh products delivered to your doorstep</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center">
                      <div className="text-success h4">💰</div>
                      <h6>Best Prices</h6>
                      <p className="small text-muted">Competitive prices with regular discounts</p>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default Products;