import React, { useEffect, useState } from 'react';
import Home from './pages/Home';

export default function App(){
  return (
    <div>
      <header style={{padding:16, background:'#f7f7f7', borderBottom:'1px solid #ddd'}}>
        <h1>Book Explorer</h1>
      </header>
      <main style={{padding:16}}>
        <Home />
      </main>
    </div>
  );
}
