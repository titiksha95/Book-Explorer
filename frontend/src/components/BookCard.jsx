import React from 'react';

export default function BookCard({ book }){
  return (
    <div style={{border:'1px solid #eee', padding:8, borderRadius:8}}>
      <img src={book.thumbnail} alt={book.title} style={{width:'100%', height:200, objectFit:'cover'}} />
      <h3 style={{fontSize:14}}>{book.title}</h3>
      <div>£{book.price}</div>
      <div>{book.inStock ? 'In stock' : 'Out of stock'}</div>
      <div>Rating: {book.rating}</div>
    </div>
  );
}
