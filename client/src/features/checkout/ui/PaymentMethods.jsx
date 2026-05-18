"use client";

import { Field, ErrorMessage } from "formik";

const PaymentMethods = () => {
  return (
    <div className="payment-methods">
      <h2 className="payment-methods__title">Спосіб оплати</h2>

      <div className="payment-methods__options">
        <label className="payment-methods__option">
          <Field
            type="radio"
            name="paymentMethod"
            value="card"
            className="payment-methods__radio"
          />
          <div className="payment-methods__option-content">
            <div className="payment-methods__option-icon">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
            </div>
            <div className="payment-methods__option-info">
              <h3 className="payment-methods__option-title">Картка</h3>
              <p className="payment-methods__option-description">
                Оплата банківською карткою онлайн
              </p>
            </div>
          </div>
        </label>

        <label className="payment-methods__option">
          <Field
            type="radio"
            name="paymentMethod"
            value="cash"
            className="payment-methods__radio"
          />
          <div className="payment-methods__option-content">
            <div className="payment-methods__option-icon">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div className="payment-methods__option-info">
              <h3 className="payment-methods__option-title">
                Готівкою при отриманні
              </h3>
              <p className="payment-methods__option-description">
                Оплата готівкою кур'єру при доставці
              </p>
            </div>
          </div>
        </label>
      </div>

      <ErrorMessage
        name="paymentMethod"
        component="div"
        className="payment-methods__error"
      />
    </div>
  );
};

export default PaymentMethods;
