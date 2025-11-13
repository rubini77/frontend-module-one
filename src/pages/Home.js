import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Carousel, Form, InputGroup, Alert, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
import { useNavigate } from 'react-router-dom';
import { productsAPI } from '../services/api';

const Home = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { products } = useSelector(state => state.products);

    const { isAdmin } = useSelector(state => state.auth);

    useEffect(() => {
        // Use products from Redux store or fetch if not available
        if (products && products.length > 0) {
            setFeaturedProducts(products.slice(0, 6));
            setLoading(false);
        } else {
            fetchFeaturedProducts();
        }
    }, [products]);

    const fetchFeaturedProducts = async () => {
        try {
            setLoading(true);
            const response = await productsAPI.getAllProducts();
            setFeaturedProducts(response.slice(0, 6));
        } catch (error) {
            console.error('Failed to fetch featured products:', error);
            dispatch(showToast({
                message: 'Failed to load featured products!',
                type: 'error'
            }));
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (product) => {
        dispatch(addToCart(product));
        dispatch(showToast({
            message: `${product.productName} added to cart!`,
            type: 'success'
        }));
    };

    const handleViewDetails = (productId) => {
        navigate(`/product/${productId}`);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
        }
    };

    // ... rest of your Home component remains the same, just update the product mapping
    const carouselItems = [
        {
            image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200',
            title: 'Fresh Organic Products',
            description: '100% Natural, Chemical-Free, and Delicious',
            buttonText: 'Shop Now',
            buttonVariant: 'success'
        },
        {
            image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200',
            title: 'Farm to Table',
            description: 'Direct from local organic farms to your doorstep',
            buttonText: 'Explore Farms',
            buttonVariant: 'outline-light'
        },
        {
            image: 'https://images.unsplash.com/photo-1574856344991-aaa31b6f4ce3?w=1200',
            title: 'Seasonal Specials',
            description: 'Discover this season\'s freshest organic picks',
            buttonText: 'View Specials',
            buttonVariant: 'warning'
        },
        {
            image: 'https://images.unsplash.com/photo-1566385101042-7a432c884ff5?w=1200',
            title: 'Healthy Living',
            description: 'Start your journey to a healthier lifestyle today',
            buttonText: 'Learn More',
            buttonVariant: 'info'
        }
    ];

    return (
        <div>
            {/* Your existing carousel and other sections */}
             {/* Enhanced Hero Carousel */}
            <Carousel fade interval={4000}>
                {carouselItems.map((item, index) => (
                    <Carousel.Item key={index}>
                        <div
                            className="d-block w-100"
                            style={{
                                height: '600px',
                                background: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${item.image})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                backgroundAttachment: 'fixed'
                            }}
                        >
                            <Carousel.Caption className="d-flex flex-column justify-content-center h-100">
                                <div className="animate__animated animate__fadeInUp">
                                    <h1 className="display-4 fw-bold mb-4">{item.title}</h1>
                                    <p className="lead mb-4 fs-4">{item.description}</p>
                                    <div className="d-flex gap-3 justify-content-center flex-wrap">
                                        <Button
                                            variant={item.buttonVariant}
                                            size="lg"
                                            onClick={() => navigate('/products')}
                                        >
                                            {item.buttonText}
                                        </Button>
                                        <Button
                                            variant="outline-light"
                                            size="lg"
                                            onClick={() => navigate('/about')}
                                        >
                                            Learn More
                                        </Button>
                                    </div>
                                </div>
                            </Carousel.Caption>
                        </div>
                    </Carousel.Item>
                ))}
            </Carousel>
            {/* Search Section */}
            <Container className="my-5">
                <Row className="justify-content-center">
                    <Col md={8} lg={6}>
                        <Card className="shadow border-0">
                            <Card.Body className="p-4">
                                <h3 className="text-center text-success mb-4">🔍 Find Your Organic Favorites</h3>
                                <Form onSubmit={handleSearch}>
                                    <InputGroup size="lg">
                                        <Form.Control
                                            type="search"
                                            placeholder="Search..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                        <Button variant="success" type="submit">
                                            Search
                                        </Button>
                                    </InputGroup>
                                    {/* <Form.Text className="text-muted">
                    Try searching for "apples", "vegetables", or "organic spinach"
                  </Form.Text> */}
                                </Form>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>

            {/* Featured Products Section */}
            <Container className="my-5">
                <Row className="mb-4">
                    <Col>
                        <h2 className="text-center text-success display-5 fw-bold">🌟 Featured Products</h2>
                        <p className="text-center text-muted fs-5">Fresh from our organic farms to your table</p>
                    </Col>
                </Row>

                {loading ? (
                    <div className="text-center">
                        <Spinner animation="border" variant="success" />
                    </div>
                ) : featuredProducts.length === 0 ? (
                    <Alert variant="info" className="text-center">
                        No featured products available at the moment.
                    </Alert>
                ) : (
                    <Row>
                        {featuredProducts.map(product => (
                            <Col key={product.id} md={6} lg={4} className="mb-4">
                                <Card className="h-100 shadow-sm border-0 product-card">
                                    <Card.Img
                                        variant="top"
                                        src={`${process.env.REACT_APP_API_URL}/public/get-product-image/${product.image}`}
                                        style={{ height: '250px', objectFit: 'cover' }}
                                        className="p-3"
                                        onError={(e) => {
                                            e.target.src = '/placeholder-image.png';
                                        }}
                                    />
                                    <Card.Body className="d-flex flex-column">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <Card.Title className="h5">{product.productName}</Card.Title>
                                            <span className="badge bg-success">{product.category}</span>
                                        </div>
                                        <Card.Text className="text-muted small flex-grow-1">
                                            Brand: {product.brandName}
                                        </Card.Text>
                                        <div className="mt-auto">
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <div>
                                                    <h5 className="text-success mb-0">Rs.{product.specialPrice}</h5>
                                                    {product.specialPrice < product.price && (
                                                        <small className="text-muted text-decoration-line-through">
                                                            Rs.{product.price}
                                                        </small>
                                                    )}
                                                </div>
                                                <span className={`badge ${product.quantity > 0 ? 'bg-success' : 'bg-danger'}`}>
                                                    {product.quantity > 0 ? 'In Stock' : 'Out of Stock'}
                                                </span>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <Button
                                                    variant="outline-success"
                                                    size="sm"
                                                    onClick={() => handleViewDetails(product.id)}
                                                    className="flex-fill"
                                                >
                                                    👀 View
                                                </Button>
                                                <Button
                                                    variant="success"
                                                    size="sm"
                                                    onClick={() => handleAddToCart(product)}
                                                    disabled={isAdmin} // Disable for admins
                                                >
                                                    {isAdmin ? '👀 View' : '🛒 Add to Cart'}
                                                </Button>
                                            </div>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </Container>

            {/* Rest of your Home component */}
             {/* Why Choose Us Section */}
            <Container fluid className="bg-light py-5">
                <Container>
                    <Row className="mb-5">
                        <Col className="text-center">
                            <h2 className="text-success display-5 fw-bold">🌿 Why Choose Organic Store?</h2>
                            <p className="lead">We're committed to bringing you the best organic experience</p>
                        </Col>
                    </Row>
                    <Row className="text-center">
                        <Col md={3} className="mb-4">
                            <div className="mb-3">
                                <span style={{ fontSize: '4rem' }}>🌱</span>
                            </div>
                            <h5>100% Organic Certified</h5>
                            <p className="text-muted">All our products are certified organic and free from harmful chemicals</p>
                        </Col>
                        <Col md={3} className="mb-4">
                            <div className="mb-3">
                                <span style={{ fontSize: '4rem' }}>🚚</span>
                            </div>
                            <h5>Free Delivery</h5>
                            <p className="text-muted">Free delivery on orders over $50. Fast and reliable shipping</p>
                        </Col>
                        <Col md={3} className="mb-4">
                            <div className="mb-3">
                                <span style={{ fontSize: '4rem' }}>💚</span>
                            </div>
                            <h5>Farm Fresh Quality</h5>
                            <p className="text-muted">Direct from local farms to ensure maximum freshness and nutrition</p>
                        </Col>
                        <Col md={3} className="mb-4">
                            <div className="mb-3">
                                <span style={{ fontSize: '4rem' }}>⭐</span>
                            </div>
                            <h5>Customer Satisfaction</h5>
                            <p className="text-muted">30-day money-back guarantee and 24/7 customer support</p>
                        </Col>
                    </Row>
                </Container>
            </Container>
            {/* Seasonal Specials */}
            <Container className="my-5">
                <Row className="mb-4">
                    <Col>
                        <h2 className="text-center text-success display-5 fw-bold">🍂 Seasonal Specials</h2>
                        <p className="text-center text-muted fs-5">Don't miss out on this season's organic favorites</p>
                    </Col>
                </Row>
                <Row>
                    <Col md={4} className="mb-4">
                        <Card className="text-center border-0 shadow">
                            <Card.Body className="p-4">
                                <span style={{ fontSize: '3rem' }}>🎃</span>
                                <Card.Title className="mt-3">Organic Pumpkins</Card.Title>
                                <Card.Text>Perfect for autumn recipes and decorations</Card.Text>
                                <Button variant="outline-success">Shop Now</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4} className="mb-4">
                        <Card className="text-center border-0 shadow">
                            <Card.Body className="p-4">
                                <span style={{ fontSize: '3rem' }}>🍎</span>
                                <Card.Title className="mt-3">Apple Harvest</Card.Title>
                                <Card.Text>Freshly picked apples from our orchards</Card.Text>
                                <Button variant="outline-success">Shop Now</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4} className="mb-4">
                        <Card className="text-center border-0 shadow">
                            <Card.Body className="p-4">
                                <span style={{ fontSize: '3rem' }}>🥕</span>
                                <Card.Title className="mt-3">Root Vegetables</Card.Title>
                                <Card.Text>Hearty root vegetables for winter meals</Card.Text>
                                <Button variant="outline-success">Shop Now</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
            {/* Newsletter Section */}
            <Container fluid className="bg-success text-white py-5">
                <Container>
                    <Row className="justify-content-center text-center">
                        <Col md={8}>
                            <h3 className="mb-3">📧 Stay Updated with Organic News</h3>
                            <p className="mb-4">Get the latest updates on new products, seasonal offers, and organic living tips</p>
                            <Form className="d-flex gap-2 justify-content-center">
                                <Form.Control
                                    type="email"
                                    placeholder="Enter your email"
                                    style={{ maxWidth: '300px' }}
                                />
                                <Button variant="light" className="text-success">
                                    Subscribe
                                </Button>
                            </Form>
                        </Col>
                    </Row>
                </Container>
            </Container>
        </div>
    );
};

export default Home;

