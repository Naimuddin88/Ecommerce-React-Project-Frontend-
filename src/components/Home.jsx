import React from 'react'
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import Hero from './common/Hero';
import LatestProducts from './common/LatestProducts';
import FeaturedProducts from './common/FeaturedProducts';
import Layout from './common/Layout';

const Home = () => {
    return (
        <>
            <Layout>
                <Hero />
                <LatestProducts />
                <FeaturedProducts />
            </Layout>



        </>
    )
}

export default Home
