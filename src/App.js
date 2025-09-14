import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from "./components/toast/ToastProvider";

// Homepage
import Homepage from "./pages/homepage";

function App() {

  // useEffect(() => {
  //   const handleKeyDown = (e) => {
  //     const key = e.key.toLowerCase();

  //     // Bloqueia F12, Ctrl+Shift+I, Ctrl+Shift+C, Ctrl+Shift+J, Ctrl+U
  //     if (
  //       e.key === 'F12' ||
  //       (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'c' || key === 'j')) ||
  //       (e.ctrlKey && key === 'u')
  //     ) {
  //       e.preventDefault();
  //       return false;
  //     }
  //   };

  //   const handleContextMenu = (e) => {
  //     e.preventDefault(); // Bloqueia botão direito
  //   };

  //   document.addEventListener('keydown', handleKeyDown);
  //   document.addEventListener('contextmenu', handleContextMenu);

  //   return () => {
  //     document.removeEventListener('keydown', handleKeyDown);
  //     document.removeEventListener('contextmenu', handleContextMenu);
  //   };
  // }, []);

  return (
    <>
      <ToastProvider>
        <Router>
          <Routes>
            {/* Rota pública */}
            <Route path="/" element={<Homepage />} />

          </Routes>
        </Router>
      </ToastProvider>
    </>
  );
}

export default App;