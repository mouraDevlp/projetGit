import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import { Calendar } from './components/ui/calendar';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Badge } from './components/ui/badge';
import { Separator } from './components/ui/separator';
import { ScrollArea } from './components/ui/scroll-area';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  Scissors, 
  Star, 
  Calendar as CalendarIcon,
  User,
  CheckCircle2,
  Instagram,
  Facebook,
  Twitter
} from 'lucide-react';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Navigation Component
function Navigation() {
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const navItems = [
    { path: '/', label: 'Accueil' },
    { path: '/services', label: 'Services & Tarifs' },
    { path: '/booking', label: 'Réservation' },
    { path: '/about', label: 'À propos' },
    { path: '/contact', label: 'Contact' }
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <Scissors className="logo-icon" />
          <span>Franconville Barber</span>
        </Link>
        
        <div className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
        
        <button 
          className="mobile-menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  );
}

// Home Page Component
function HomePage() {
  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">
            L'art du style masculin à Franconville
          </h1>
          <p className="hero-subtitle">
            Découvrez l'excellence du barbier traditionnel dans un cadre moderne et raffiné
          </p>
          <div className="hero-buttons">
            <Link to="/booking">
              <Button className="btn-primary">
                <CalendarIcon className="btn-icon" />
                Réserver maintenant
              </Button>
            </Link>
            <Link to="/services">
              <Button variant="outline" className="btn-secondary">
                Nos Services
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Nos Services Premium</h2>
          <div className="services-grid">
            <Card className="service-card">
              <CardHeader>
                <CardTitle>Coupe Classique</CardTitle>
                <CardDescription>Coupe traditionnelle avec finitions précises</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="service-price">25€</div>
              </CardContent>
            </Card>
            
            <Card className="service-card">
              <CardHeader>
                <CardTitle>Rasage Traditionnel</CardTitle>
                <CardDescription>Rasage à l'ancienne au rasoir droit</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="service-price">35€</div>
              </CardContent>
            </Card>
            
            <Card className="service-card">
              <CardHeader>
                <CardTitle>Package Complet</CardTitle>
                <CardDescription>Coupe + Barbe + Soin visage</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="service-price">70€</div>
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center">
            <Link to="/services">
              <Button className="btn-primary">Voir tous les services</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section bg-dark">
        <div className="container">
          <h2 className="section-title text-gold">Pourquoi nous choisir ?</h2>
          <div className="features-grid">
            <div className="feature-item">
              <Star className="feature-icon" />
              <h3>Excellence & Tradition</h3>
              <p>Plus de 10 ans d'expérience dans l'art du barbier traditionnel</p>
            </div>
            
            <div className="feature-item">
              <Scissors className="feature-icon" />
              <h3>Équipement Premium</h3>
              <p>Outils professionnels et produits haut de gamme pour votre confort</p>
            </div>
            
            <div className="feature-item">
              <Clock className="feature-icon" />
              <h3>Service Personnalisé</h3>
              <p>Chaque coupe est adaptée à votre style et votre personnalité</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Services Page Component
function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/services`);
      setServices(response.data.services);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Chargement des services...</div>;
  }

  return (
    <div className="page-container">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Services & Tarifs</h1>
          <p className="page-subtitle">
            Découvrez notre gamme complète de services professionnels
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="services-list">
            {services.map((service) => (
              <Card key={service.id} className="service-detail-card">
                <CardHeader>
                  <div className="service-header">
                    <div>
                      <CardTitle className="service-name">{service.name}</CardTitle>
                      <CardDescription className="service-description">
                        {service.description}
                      </CardDescription>
                    </div>
                    <div className="service-pricing">
                      <div className="service-price">{service.price}€</div>
                      <Badge variant="outline" className="service-duration">
                        {service.duration} min
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
          
          <div className="text-center">
            <Link to="/booking">
              <Button className="btn-primary">
                <CalendarIcon className="btn-icon" />
                Prendre rendez-vous
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// Booking Page Component
function BookingPage() {
  const [services, setServices] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [bookingData, setBookingData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    date: '',
    time: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split('T')[0];
      setBookingData(prev => ({ ...prev, date: dateStr }));
      fetchAvailableSlots(dateStr);
    }
  }, [selectedDate]);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/services`);
      setServices(response.data.services);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const fetchAvailableSlots = async (date) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/available-slots?date=${date}`);
      setAvailableSlots(response.data.available_slots);
    } catch (error) {
      console.error('Error fetching available slots:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/bookings`, bookingData);
      setSuccess(true);
      setBookingData({
        name: '',
        email: '',
        phone: '',
        service: '',
        date: '',
        time: '',
        notes: ''
      });
      setSelectedDate(null);
    } catch (error) {
      alert(error.response?.data?.detail || 'Erreur lors de la réservation');
    } finally {
      setLoading(false);
    }
  };

  const isDateDisabled = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || date.getDay() === 0; // Disable past dates and Sundays
  };

  if (success) {
    return (
      <div className="page-container">
        <section className="section">
          <div className="container">
            <Card className="success-card">
              <CardHeader className="text-center">
                <CheckCircle2 className="success-icon" />
                <CardTitle className="success-title">
                  Réservation confirmée !
                </CardTitle>
                <CardDescription>
                  Votre rendez-vous a été enregistré avec succès. 
                  Un email de confirmation vous a été envoyé.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button onClick={() => setSuccess(false)} className="btn-primary">
                  Nouvelle réservation
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-container">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Réservation en ligne</h1>
          <p className="page-subtitle">
            Choisissez votre service et votre créneau préféré
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-grid">
              {/* Personal Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Vos informations</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="name">Nom complet *</Label>
                    <Input
                      id="name"
                      value={bookingData.name}
                      onChange={(e) => setBookingData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={bookingData.email}
                      onChange={(e) => setBookingData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">Téléphone *</Label>
                    <Input
                      id="phone"
                      value={bookingData.phone}
                      onChange={(e) => setBookingData(prev => ({ ...prev, phone: e.target.value }))}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Service Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>Service souhaité</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={bookingData.service}
                    onValueChange={(value) => setBookingData(prev => ({ ...prev, service: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choisissez un service" />
                    </SelectTrigger>
                    <SelectContent>
                      {services.map((service) => (
                        <SelectItem key={service.id} value={service.name}>
                          {service.name} - {service.price}€
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </div>

            {/* Date Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Choisissez une date</CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={isDateDisabled}
                  className="booking-calendar"
                />
              </CardContent>
            </Card>

            {/* Time Selection */}
            {selectedDate && availableSlots.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Créneaux disponibles</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="time-slots">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`time-slot ${bookingData.time === slot ? 'selected' : ''}`}
                        onClick={() => setBookingData(prev => ({ ...prev, time: slot }))}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Notes (optionnel)</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Demandes particulières, préférences..."
                  value={bookingData.notes}
                  onChange={(e) => setBookingData(prev => ({ ...prev, notes: e.target.value }))}
                />
              </CardContent>
            </Card>

            <Button
              type="submit"
              disabled={loading || !bookingData.name || !bookingData.email || !bookingData.service || !bookingData.time}
              className="btn-primary booking-submit"
            >
              {loading ? 'Réservation en cours...' : 'Confirmer la réservation'}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}

// About Page Component
function AboutPage() {
  return (
    <div className="page-container">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">À propos de Franconville Barber</h1>
          <p className="page-subtitle">
            Découvrez notre histoire et notre passion pour l'art du barbier
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-content">
            <div className="about-text">
              <h2>Notre Histoire</h2>
              <p>
                Fondé en 2014 à Franconville, notre salon de barbier perpétue la tradition 
                de l'art masculin avec une approche moderne et raffinée. Nous combinons 
                les techniques ancestrales du barbier traditionnel avec les dernières 
                tendances contemporaines.
              </p>
              
              <h3>Notre Philosophy</h3>
              <p>
                Chaque homme mérite un service exceptionnel. C'est pourquoi nous prenons 
                le temps nécessaire pour comprendre vos attentes et vous offrir une 
                expérience unique dans un cadre élégant et masculin.
              </p>
              
              <h3>Notre Équipe</h3>
              <p>
                Nos barbiers professionnels, formés aux techniques traditionnelles et 
                modernes, vous accueillent dans un environnement chaleureux où 
                l'excellence du service est notre priorité absolue.
              </p>
            </div>
            
            <div className="about-stats">
              <Card>
                <CardContent className="stat-item">
                  <div className="stat-number">10+</div>
                  <div className="stat-label">Années d'expérience</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="stat-item">
                  <div className="stat-number">5000+</div>
                  <div className="stat-label">Clients satisfaits</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="stat-item">
                  <div className="stat-number">6</div>
                  <div className="stat-label">Services premium</div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Contact Page Component
function ContactPage() {
  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post(`${API_BASE_URL}/api/contact`, contactData);
      setSuccess(true);
      setContactData({ name: '', email: '', phone: '', message: '' });
    } catch (error) {
      alert('Erreur lors de l\'envoi du message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <section className="page-header">
        <div className="container">
          <h1 className="page-title">Contact</h1>
          <p className="page-subtitle">
            Contactez-nous pour plus d'informations
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="contact-content">
            {/* Contact Info */}
            <div className="contact-info">
              <Card>
                <CardHeader>
                  <CardTitle>Informations de contact</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="contact-item">
                    <MapPin className="contact-icon" />
                    <div>
                      <h4>Adresse</h4>
                      <p>123 Avenue de la République<br />95130 Franconville</p>
                    </div>
                  </div>
                  
                  <div className="contact-item">
                    <Phone className="contact-icon" />
                    <div>
                      <h4>Téléphone</h4>
                      <p>01 34 12 34 56</p>
                    </div>
                  </div>
                  
                  <div className="contact-item">
                    <Mail className="contact-icon" />
                    <div>
                      <h4>Email</h4>
                      <p>contact@franconvillebarber.fr</p>
                    </div>
                  </div>
                  
                  <div className="contact-item">
                    <Clock className="contact-icon" />
                    <div>
                      <h4>Horaires d'ouverture</h4>
                      <div className="opening-hours">
                        <p>Lundi - Vendredi: 9h00 - 19h00</p>
                        <p>Samedi: 9h00 - 18h00</p>
                        <p>Dimanche: Fermé</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="contact-form-container">
              {success ? (
                <Card>
                  <CardContent className="success-message">
                    <CheckCircle2 className="success-icon" />
                    <h3>Message envoyé !</h3>
                    <p>Nous vous répondrons dans les plus brefs délais.</p>
                    <Button onClick={() => setSuccess(false)}>
                      Envoyer un autre message
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>Envoyez-nous un message</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="contact-name">Nom *</Label>
                        <Input
                          id="contact-name"
                          value={contactData.name}
                          onChange={(e) => setContactData(prev => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="contact-email">Email *</Label>
                        <Input
                          id="contact-email"
                          type="email"
                          value={contactData.email}
                          onChange={(e) => setContactData(prev => ({ ...prev, email: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="contact-phone">Téléphone</Label>
                        <Input
                          id="contact-phone"
                          value={contactData.phone}
                          onChange={(e) => setContactData(prev => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="contact-message">Message *</Label>
                        <Textarea
                          id="contact-message"
                          rows={5}
                          value={contactData.message}
                          onChange={(e) => setContactData(prev => ({ ...prev, message: e.target.value }))}
                          required
                        />
                      </div>
                      
                      <Button type="submit" disabled={loading} className="btn-primary">
                        {loading ? 'Envoi en cours...' : 'Envoyer le message'}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Google Maps Embed */}
          <div className="map-container">
            <h3>Notre localisation</h3>
            <div className="map-embed">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2622.1234567890123!2d2.2287!3d49.0393!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNDnCsDAyJzIxLjUiTiAywrAxMyczNy40IkU!5e0!3m2!1sfr!2sfr!4v1234567890"
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Franconville Barber Location"
              ></iframe>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// Footer Component
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>Franconville Barber</h4>
            <p>L'art du style masculin à Franconville</p>
            <div className="social-links">
              <a href="#" className="social-link">
                <Instagram size={20} />
              </a>
              <a href="#" className="social-link">
                <Facebook size={20} />
              </a>
              <a href="#" className="social-link">
                <Twitter size={20} />
              </a>
            </div>
          </div>
          
          <div className="footer-section">
            <h4>Contact</h4>
            <p>123 Avenue de la République</p>
            <p>95130 Franconville</p>
            <p>01 34 12 34 56</p>
          </div>
          
          <div className="footer-section">
            <h4>Horaires</h4>
            <p>Lun - Ven: 9h00 - 19h00</p>
            <p>Samedi: 9h00 - 18h00</p>
            <p>Dimanche: Fermé</p>
          </div>
          
          <div className="footer-section">
            <h4>Services</h4>
            <p>Coupe Classique</p>
            <p>Rasage Traditionnel</p>
            <p>Soins Visage</p>
          </div>
        </div>
        
        <Separator className="footer-separator" />
        
        <div className="footer-bottom">
          <p>&copy; 2024 Franconville Barber. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}

// Main App Component
function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;