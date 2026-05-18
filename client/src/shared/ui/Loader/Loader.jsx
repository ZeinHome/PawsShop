"use client";

import "./Loader.scss";

const Loader = ({ size = "medium", fullScreen = false }) => {
  const sizeClass = `loader--${size}`;

  if (fullScreen) {
    return (
      <div className="loader-fullscreen">
        <div className={`loader ${sizeClass}`}>
          <div className="loader__paw">
            <div className="loader__toes">
              <div className="loader__toe loader__toe--1"></div>
              <div className="loader__toe loader__toe--2"></div>
              <div className="loader__toe loader__toe--3"></div>
            </div>
            <div className="loader__pad"></div>
          </div>
          <div className="loader__dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
          <p className="loader__text">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`loader ${sizeClass}`}>
      <div className="loader__paw">
        <div className="loader__toes">
          <div className="loader__toe loader__toe--1"></div>
          <div className="loader__toe loader__toe--2"></div>
          <div className="loader__toe loader__toe--3"></div>
        </div>
        <div className="loader__pad"></div>
      </div>
      <div className="loader__dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <p className="loader__text">Загрузка...</p>
    </div>
  );
};

export default Loader;
