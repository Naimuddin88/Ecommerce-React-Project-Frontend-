import React, { useContext, useEffect, useState } from 'react'
import Layout from './common/Layout'
import { Link, useParams } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Thumbs, FreeMode, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/navigation';
import 'swiper/css/thumbs';
import Tab from 'react-bootstrap/Tab';
import Tabs from 'react-bootstrap/Tabs';

import ProductImgOne from '../assets/image/Mens/five.jpg'
import ProductImgTwo from '../assets/image/Mens/Six.jpg'
import ProductImgThree from '../assets/image/Mens/Seven.jpg'

import { Rating } from 'react-simple-star-rating'
import { apiUrl } from './common/http';
import { CartContext } from './context/Cart';
import { toast } from 'react-toastify/unstyled';



const Product = () => {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [rating, setRating] = useState(4)
  const [product, setProduct] = useState({})
  const [productImages, setProductImages] = useState([])
  const [productSizes, setProductSizes] = useState([])
  const [sizeSelected, setSizeSelected] = useState(null)
  const params = useParams();
  const { addToCart } = useContext(CartContext);

  const fetchProduct = async () => {
    fetch(`${apiUrl}/get-product/${params.id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
      .then(res => res.json())
      .then(result => {
        if (result.status == 200) {
          setProduct(result.data)
          setProductImages(result.data.product_images)
          setProductSizes(result.data.product_sizes)
        } else {
          console.log("Something went wrong");
        }
      })
  }

  // const handleAddToCart = () => {
  //   if(productSizes.length > 0){
  //     if(sizeSelected == null) {
  //       toast.error("Please select a size")
  //     } else{
  //       addToCart(product,sizeSelected)
  //       toast.success("Product successfully added to cart")

  //     }
  //   } else {
  //     addToCart(product,null)
  //     toast.success("Product successfully added to cart")

  //   }
  // }

  const handleAddToCart = () => {
    // console.log("Button Clicked");
     if (!product?.id) {
      alert('Product not loaded yet');
      return;
    }

    if (!sizeSelected) {
      alert('Please select a size');
      return;
    }

    addToCart({
      product_id: product.id,
      size_id: sizeSelected,
      qty: 1
    });
  };

  useEffect(() => {
    fetchProduct();
  }, []);

  return (
    <Layout>
      <div className="container mt-4 product-detail">
        <div className="row">
          <div className="col-md-12">
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb">
                <li className="breadcrumb-item"><Link to="/">Home</Link></li>
                <li className="breadcrumb-item " aria-current="page"><Link to="/Shop">Shop</Link></li>
                <li className="breadcrumb-item active" aria-current="page">Dummy Product Title</li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="row mb-5">
          <div className="col-md-5">
            <div className="row">
              <div className="col-2">

                <Swiper
                  style={{
                    '--swiper-navigation-color': '#000',
                    '--swiper-pagination-color': '#000',
                  }}
                  onSwiper={setThumbsSwiper}
                  loop={true}
                  direction={`vertical`}
                  spaceBetween={10}
                  slidesPerView={6}
                  freeMode={true}
                  watchSlidesProgress={true}
                  modules={[FreeMode, Navigation, Thumbs]}
                  className="mySwiper mt-2"
                >

                  {
                    productImages && productImages.map((product_image => {
                      return (
                        <SwiperSlide key={index}>
                          <div className='content'>
                            <img
                              src={product_image.image_url}
                              // src={ProductImgOne}
                              alt=""
                              height={100}
                              className='w-100' />
                          </div>
                        </SwiperSlide>
                      )
                    })
                    )
                  }
                  {/* <SwiperSlide>
                    <div className='content'>
                      <img
                        src={ProductImgOne}
                        alt=""
                        height={100}
                        className='w-100' />
                    </div>
                  </SwiperSlide> */}

                  <SwiperSlide>
                    <div className='content'>
                      <img
                        src={ProductImgTwo}
                        alt=""
                        height={100}
                        className='w-100' />
                    </div>
                  </SwiperSlide>

                  <SwiperSlide>
                    <div className='content'>
                      <img
                        src={ProductImgThree}
                        alt=""
                        height={100}
                        className='w-100' />
                    </div>
                  </SwiperSlide>
                </Swiper>

              </div>

              <div className="col-10">
                <Swiper
                  style={{
                    '--swiper-navigation-color': '#000',
                    '--swiper-pagination-color': '#000',
                  }}
                  loop={true}
                  spaceBetween={0}
                  navigation={true}
                  thumbs={thumbsSwiper ? { swiper: thumbsSwiper } : undefined}
                  modules={[FreeMode, Navigation, Thumbs]}
                  className="mySwiper2"
                >
                  {
                    productImages && productImages.map((product_image => {
                      return (
                        <SwiperSlide key={index}>
                          <div className='content'>
                            <img
                              src={product_image.image_url}
                              alt=""
                              className='w-100' />
                          </div>
                        </SwiperSlide>
                      )
                    })
                    )
                  }
                  <SwiperSlide >
                    <div className='content'>
                      <img
                        src={ProductImgOne}
                        alt=""
                        className='w-100' />
                    </div>
                  </SwiperSlide>

                  <SwiperSlide >
                    <div className='content'>
                      <img
                        src={ProductImgTwo}
                        alt=""
                        className='w-100' />
                    </div>
                  </SwiperSlide>

                  <SwiperSlide >
                    <div className='content'>
                      <img
                        src={ProductImgThree}
                        alt=""
                        className='w-100' />
                    </div>
                  </SwiperSlide>
                </Swiper>

              </div>
            </div>
          </div>

          <div className="col-md-7">
            <h2>{product.title}</h2>

            <div className='d-flex'>
              <Rating
                size={20}
                readonly
                initialValue={rating}
              />
              <span className='pt-1 ps-2'>10 Reviews</span>
            </div>

            <div className="price h3 py-3">
              {/* $20 <span className='text-decoration-line-through'>$25</span> */}
              ${product.price} &nbsp;
              {
                product.compare_price && <span className="text-decoration-line-through">${product.compare_price}</span>
              }
            </div>

            <div>
              {product.short_description}
            </div>
            <div className='pt-3'>
              <strong className='pt-3'>Select Size</strong>
              <div className="sizes pt-2">
                {
                  productSizes && productSizes.map((ps) => {
                    return (
                      // <button
                      // key={`p-size-${product_size.id}`}
                      // onClick={() => setSizeSelected(product_size.Size.id)}
                      //   className={`btn btn-size me-2 ${sizeSelected === product_size.size_id ? 'active' : ''}`}>{product_size.size.name}
                      //   </button>
                      <button
                        key={ps.id}
                        onClick={() => setSizeSelected(ps.size_id)}
                        className={`btn btn-size me-2 ${sizeSelected === ps.size_id ? 'active' : ''
                          }`}
                      >
                        {ps.size.name}
                      </button>
                    )
                  })
                }

              </div>
            </div>

            <div className="add-to-cart my-4">
              <button
                onClick={() => handleAddToCart()}
                className="btn btn-primary text-uppercase">Add to Cart</button>
            </div>

            <hr />

            <div>
              <strong>SKU: </strong>
              {product.sku}
            </div>


          </div>
        </div>

        <div className="row pb-5">
          <div className="col-md-12">
            <Tabs
              defaultActiveKey="description"
              id="uncontrolled-tab-example"
              className="mb-3"
            >
              <Tab eventKey="description" title="Description">
                <div dangerouslySetInnerHTML={{ __html: product.description }}></div>
              </Tab>
              <Tab eventKey="reviews" title="Review (10)">
                Review Area
              </Tab>
            </Tabs>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default Product
