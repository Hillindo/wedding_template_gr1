"use client";
import { Swiper, SwiperSlide } from 'swiper/react';
import React, { useEffect, useState } from 'react';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Autoplay, Navigation } from 'swiper/modules';
import { motion, AnimatePresence } from "framer-motion";

type GalleryPhoto = {
    src: string;
    full: string;
};

const cleanUrl = (value: any): string =>
    typeof value === "string" ? value.trim() : "";

const normalizeGalleryPhoto = (photo: any): GalleryPhoto | null => {
    const src =
        cleanUrl(photo?.image_crop) ||
        cleanUrl(photo?.image) ||
        cleanUrl(photo?.url);
    if (!src) return null;
    const full =
        cleanUrl(photo?.url) ||
        cleanUrl(photo?.image_crop) ||
        cleanUrl(photo?.image) ||
        src;
    return { src, full };
};

// Galeri tetap tampil walau data galeri kosong: gunakan foto yang tersedia
// dari cover, foto pengantin, lalu love story (tanpa duplikat).
const buildFallbackPhotos = (data: any): GalleryPhoto[] => {
    const left = data?.brideGroomLeft?.[0];
    const right = data?.brideGroomRight?.[0];
    const sources = [
        data?.frontPage?.front_page,
        data?.backgroundImage?.background_image,
        left?.image_female,
        left?.image_male,
        right?.image_male,
        right?.image_female,
        ...(Array.isArray(data?.loveStory)
            ? data.loveStory.map((story: any) => story?.images)
            : []),
    ];
    const seen = new Set<string>();
    const photos: GalleryPhoto[] = [];
    sources.forEach((source) => {
        const url = cleanUrl(source);
        if (!url || seen.has(url)) return;
        seen.add(url);
        photos.push({ src: url, full: url });
    });
    return photos;
};

export default function Gallery({ data }: any) {
    const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>([]);
    const [fallbackPhotos, setFallbackPhotos] = useState<GalleryPhoto[]>([]);
    const [galleryVideos, setGalleryVideos] = useState<any[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState<GalleryPhoto | null>(null);
    const [caption5, setCaption5] = useState("");
    const [defaultCaption5, setDefaultCaption5] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Video galeri dipisahkan dari video cover oleh backend
                // (preweddingGalleryVideo); jangan pakai video pertama sebagai cover.
                setGalleryVideos(
                    Array.isArray(data?.preweddingGalleryVideo)
                        ? data.preweddingGalleryVideo
                        : [],
                );
                setGalleryPhotos(
                    (Array.isArray(data?.preweddingPhoto) ? data.preweddingPhoto : [])
                        .map(normalizeGalleryPhoto)
                        .filter((photo: GalleryPhoto | null): photo is GalleryPhoto => photo !== null),
                );
                setFallbackPhotos(buildFallbackPhotos(data));
                setCaption5("");
                setDefaultCaption5("");
                data?.captions?.forEach((res: any) => {
                    if (res.category_type == 5) {
                        setCaption5(res.description);
                    }
                });
                data?.defaultCaption?.forEach((res: any) => {
                    if (res.category_type == 5 && res.is_default == 1) {
                        setDefaultCaption5(res.description);
                    }
                });
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, [data]);

    const itemA = {
        hidden: { scale: 0, y: 200 },
        show: { scale: 1, y: 0 },
    };

    const galleryCaption = caption5 || defaultCaption5;
    const hasVideo = galleryVideos.length > 0;
    const hasGalleryPhotos = galleryPhotos.length > 0;
    const displayPhotos = hasGalleryPhotos
        ? galleryPhotos
        : (!hasVideo ? fallbackPhotos : []);
    const hasDisplayPhotos = displayPhotos.length > 0;

    if (!galleryCaption && !hasVideo && !hasDisplayPhotos) return null;

    return (
        <div className="w-full h-full relative" id='gallery'>
            <div className='mix-blend-multiply bg-[#051E31] top-0 bg-bottom h-full w-full absolute'
                style={{ backgroundImage: `url('/img/bg-8.png')` }}></div>
            <div className="w-full h-full py-16 px-6 text-center z-20 relative">

                <motion.h1
                    initial={{ opacity: 0, x: "-50%" }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1 }}
                    viewport={{ once: true }}
                    className="text-5xl text-white mb-8 capitalize"
                    style={{ fontFamily: `${data?.fontTitle ? data?.fontTitle?.font_title : "Saignh"}` }}>
                    Galeri
                </motion.h1>
                {galleryCaption ? (
                    <p className='px-2 text-sm font-quicksand py-10 text-white'>
                        {galleryCaption}
                    </p>
                ) : null}
                {hasVideo ? (
                    galleryVideos.map((res: any, videoIndex: any) => (
                        <motion.div
                            key={res?.id ?? videoIndex}
                            variants={itemA}
                            className="w-full aspect-video rounded-xl overflow-hidden mb-8">

                            {res?.url_video ? (
                                <iframe className="w-full h-full" src={`${res.url_video}`} title="Video galeri" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen ></iframe>
                            ) : (
                                <video className='w-full h-full' src={`${res.video_name}`} preload='auto' controls></video>
                            )}

                        </motion.div>

                    ))
                ) : null}
                <div>
                    {hasDisplayPhotos && (
                        <Swiper
                            slidesPerView={2}
                            spaceBetween={10}

                            autoplay={{
                                delay: 2500,
                                disableOnInteraction: false,
                            }}
                            navigation={true}
                            modules={[Autoplay, Navigation]}
                            className="mySwiper h-full"
                        >
                            {displayPhotos.map((res, index) => (
                                <SwiperSlide key={`${res.src}-${index}`}>
                                    <div
                                        onClick={() => {
                                            setSelectedImage(res);
                                            setShowModal(true);
                                        }}
                                        className='w-full h-64 rounded-xl overflow-hidden' >
                                        <motion.img
                                            initial={{ opacity: 0 }}
                                            whileInView={{ opacity: 1 }}
                                            transition={{ duration: 1 }}
                                            src={res.src} alt="Foto galeri" className='w-full h-full object-cover' />
                                    </div>
                                </SwiperSlide>
                            ))}
                        </Swiper>
                    )}
                    <AnimatePresence>
                        {showModal && selectedImage && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0 }}
                                transition={{ type: "spring", bounce: 0.5, duration: 0.75 }}

                                className="fixed inset-0 flex items-center justify-center z-[100] max-w-md px-8 mx-auto">
                                <div className="bg-white p-6 rounded-lg shadow-lg relative">
                                    <button className='rounded-full bg-red-600 text-white absolute top-2 right-2 px-3 py-1 hover:bg-slate-400'
                                        onClick={() => setShowModal(false)}
                                        aria-label="Tutup foto"
                                    >
                                        <i className='fa fa-close'></i>
                                    </button>
                                    <div className='mt-5 w-4/5 mx-auto'>
                                        <img src={selectedImage.full} className="w-full" alt="Foto galeri" />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
