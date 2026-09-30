import React, { useState } from "react";
import { FaCircleChevronLeft, FaCircleChevronRight } from "react-icons/fa6";

const ImageCarousel = () => {
  const images = [
    "s1.jpg",
    "h1.jpg",
    "h2.jpg",
    "s2.jpg",
    "s3.jpg",
    "s4.jpg",
    "s5.jpg",
    "s6.jpg",
    "s7.jpg",
    "s8.jpg",
    "s9.jpg",
    "s10.jpg",
  ];
  const visibleCount = 5;
  const [index, setIndex] = useState(0);

  const next = () =>
    setIndex((p) => (p >= images.length - visibleCount ? 0 : p + 1));
  const prev = () =>
    setIndex((p) => (p <= 0 ? images.length - visibleCount : p - 1));

  return (
    <div className="pr-4 pl-4 ">
      <div className="relative w-full overflow-hidden rounded-2xl bg-white p-2 shadow-md mt-1">
        <div className="overflow-hidden w-full">
          <div
            className="flex gap-4 transition-transform duration-300 ease-out will-change-transform"
            style={{
              transform: `translate3d(-${index * (100 / visibleCount)}%, 0, 0)`,
            }}
          >
            {images.map((img, i) => (
              <div
                key={i}
                className="flex-none"
                style={{ width: `${100 / visibleCount}%` }}
              >
                <div className="h-44 rounded-xl overflow-hidden">
                  <img
                    src={img}
                    alt="property"
                    className="w-full h-full object-cover block"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={prev}
          className="absolute left-2 top-1/2 -translate-y-1/2 z-10"
        >
          <FaCircleChevronLeft size={30} color="#ffffff" />
        </button>
        <button
          onClick={next}
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10"
        >
          <FaCircleChevronRight size={30} color="#ffffff" />
        </button>
      </div>
    </div>
  );
};

export default ImageCarousel;
