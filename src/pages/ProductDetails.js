import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/slices/cartSlice';
const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  // Mock product data - in real app, this would come from API
  const products = {
    1: {
      id: 1,
      name: 'Organic Apples',
      price: 4.99,
      image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600',
      category: 'Fruits',
      description: 'Fresh, crisp organic apples grown in our certified organic orchards. Perfect for snacking, baking, or making fresh juice.',
      nutrition: 'Rich in fiber, vitamin C, and various antioxidants.',
      origin: 'Washington State, USA',
      inStock: true
    },
    2: {
      id: 2,
      name: 'Fresh Carrots',
      price: 3.49,
      image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600',
      category: 'Vegetables',
      description: 'Sweet and crunchy organic carrots, harvested at peak freshness for maximum flavor and nutrition.',
      nutrition: 'High in vitamin A, beta-carotene, and fiber.',
      origin: 'California, USA',
      inStock: true
    }
  };
  const product = products[id];
  if (!product) {
    return (
      <Container className="my-5">
        <Alert variant="danger">
          Product not found!
        </Alert>
        <Button variant="success" onClick={() => navigate('/')}>
          Back to Home
        </Button>
      </Container>
    );
  }
  const handleAddToCart = () => {
    dispatch(addToCart(product));
  };
  return (
    <Container className="my-5">
      <Button variant="outline-secondary" onClick={() => navigate('/')} className="mb-4">
        ← Back to Products
      </Button>
      <Row>
        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Img 
              variant="top" 
              src={product.image} 
              style={{ height: '400px', objectFit: 'cover' }}
            />
          </Card>
        </Col>
        <Col md={6}>
          <Card className="shadow-sm h-100">
            <Card.Body>
              <Badge bg="success" className="mb-2">{product.category}</Badge>
              <h2>{product.name}</h2>
              <h4 className="text-success mb-3">${product.price}</h4>
              <div className="mb-3">
                <h5>Description</h5>
                <p className="text-muted">{product.description}</p>
              </div>
              <div className="mb-3">
                <h5>Nutrition Facts</h5>
                <p className="text-muted">{product.nutrition}</p>
              </div>
              <div className="mb-4">
                <h5>Origin</h5>
                <p className="text-muted">{product.origin}</p>
              </div>
              <div className="d-grid gap-2">
                <Button 
                  variant="success" 
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                >
                  {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                </Button>
                <Button 
                  variant="outline-success" 
                  onClick={() => navigate('/cart')}
                >
                  View Cart
                </Button>
              </div>
              {!product.inStock && (
                <Alert variant="warning" className="mt-3">
                  This product is currently out of stock. Check back soon!
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
export default ProductDetails;