import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react';
import SliderOneImage from '../../assets/image/banner-1.jpg';
import SliderTwoImage from '../../assets/image/banner-2.jpg';
const Hero = () => {
    return (
        <section className='section-1'>
            <Swiper
                spaceBetween={30}
                slidesPerView={1}
                loop={true}
                grabCursor={true}
                onSlideChange={() => console.log('slide change')}
                onSwiper={(swiper) => console.log(swiper)}
            >
                <SwiperSlide>
                    <div className="content" style={{ backgroundImage: `url(${SliderOneImage})` }}>
                    </div>
                </SwiperSlide>
                <SwiperSlide>
                    <div className="content" style={{ backgroundImage: `url(${SliderTwoImage})` }}>
                    </div>
                </SwiperSlide>
            </Swiper>
        </section>
    )
}

export default Hero
