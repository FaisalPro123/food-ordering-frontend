import React, { useState, useEffect } from 'react';
import { foodAPI, categoryAPI, BASE_URL } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FiPlus, FiSearch } from 'react-icons/fi';
import '../styles/main.css';

const Home = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [foodsRes, categoriesRes] = await Promise.all([
        foodAPI.getAll(),
        categoryAPI.getAll()
      ]);

      console.log('Foods:', foodsRes.data);
      console.log('Categories:', categoriesRes.data);

      setFoods(foodsRes.data?.data || []);
      setCategories(categoriesRes.data?.data || []);
    } catch (error) {
      console.error(error);
      toast.error('Gagal mengambil data');
    } finally {
      setLoading(false);
    }
  };

  const filteredFoods = foods.filter((food) => {
    const matchCategory =
      selectedCategory === 'all' ||
      Number(food.category_id) === Number(selectedCategory);

    const matchSearch = food.name
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase());

    return matchCategory && matchSearch && food.is_available;
  });

  const handleAddToCart = (food) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }

    addToCart(food);
    toast.success(`${food.name} ditambahkan ke keranjang`);
  };

  if (loading) {
    return (
      <div className="loading">
        Loading...
      </div>
    );
  }

  return (
    <div className="home">

      <section className="hero">

        <div className="hero-content">

          <span className="hero-badge">
            Promo hingga 50%
          </span>

          <h1>Temukan Menu Favoritmu</h1>

          <p>
            Pesan makanan terbaik dengan cepat,
            mudah, dan langsung sampai ke tujuan.
          </p>

          <div className="search-bar">
            <FiSearch className="search-icon" />

            <input
              type="text"
              placeholder="Cari makanan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

        </div>

        <div className="hero-image">

          {foods.length > 0 && foods[0]?.image ? (
            <img
              src={`${BASE_URL}/uploads/${foods[0].image}`}
              alt={foods[0].name}
            />
          ) : (
            <div className="hero-placeholder">
              SantapKu
            </div>
          )}

        </div>

      </section>

      <div className="container">

        <div className="categories">

          <button
            className={`category-btn ${
              selectedCategory === 'all' ? 'active' : ''
            }`}
            onClick={() => setSelectedCategory('all')}
          >
            Semua
          </button>

          {categories.map((category) => (
            <button
              key={category.id}
              className={`category-btn ${
                Number(selectedCategory) === Number(category.id)
                  ? 'active'
                  : ''
              }`}
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
            </button>
          ))}

        </div>

        <div className="section-header">

          <h2 className="section-title">
            Menu Populer
          </h2>

          <span className="food-count">
            {filteredFoods.length} Menu
          </span>
        </div>
        <div className="foods-grid">
          {filteredFoods.length === 0 ? (

            <div className="no-foods">
              <h3>Belum ada menu tersedia</h3>
              <p>Periksa API atau tambahkan data makanan.</p>
            </div>

          ) : (

            filteredFoods.map((food) => (

              <div
                key={food.id}
                className="food-card"
              >

                <div className="food-image">

                  {food.image ? (
                    <img
                      src={`${BASE_URL}/uploads/${food.image}`}
                      alt={food.name}
                    />
                  ) : (
                    <div className="no-image">
                      No Image
                    </div>
                  )}

                  <span className="category-badge">
                    {food.category_name}
                  </span>

                </div>

                <div className="food-info">

                  <h3>{food.name}</h3>

                  <p className="food-description">
                    {food.description}
                  </p>

                  <div className="food-footer">

                    <span className="food-price">
                      Rp {Number(food.price).toLocaleString('id-ID')}
                    </span>

                    <button
                      className="add-to-cart-btn"
                      onClick={() => handleAddToCart(food)}
                    >
                      <FiPlus />
                      Add
                    </button>

                  </div>

                </div>

              </div>

            ))

          )}

        </div>

      </div>

    </div>
  );
};

export default Home;