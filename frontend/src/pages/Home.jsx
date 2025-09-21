import React, { useEffect, useState } from 'react';
import BookCard from '../components/BookCard';

export default function Home(){
  const [books, setBooks] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(()=>{
    fetchBooks();
  }, [page]);

  async function fetchBooks(){
    try{
      const res = await fetch(`http://localhost:5000/api/books?page=${page}&limit=12`);
      const data = await res.json();
      setBooks(data.items || []);
    }catch(e){
      console.error(e);
    }
  }

  return (
    <div>
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:16}}>
        {books.map(b=> <BookCard key={b._id || b.detailUrl} book={b} />)}
      </div>
      <div style={{marginTop:16}}>
        <button onClick={()=> setPage(p=> Math.max(1, p-1))}>Prev</button>
        <span style={{margin:'0 8px'}}>Page {page}</span>
        <button onClick={()=> setPage(p=> p+1)}>Next</button>
      </div>
    </div>
  );
}
