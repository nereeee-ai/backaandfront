"use client";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export function ToastHost() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={3200}
      hideProgressBar={false}
      newestOnTop
      closeOnClick
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme="light"
    />
  );
}

export function notifySuccess(msg) {
  toast.success(msg);
}

export function notifyError(msg) {
  toast.error(msg);
}

export function notifyInfo(msg) {
  toast.info(msg);
}
