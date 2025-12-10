import React, { useState } from "react";
import { Card, Form } from "react-bootstrap";
import { useDispatch } from "react-redux";
import { setCategory } from "../slices/filterSlice";

function ProductFilter() {
  const dispatch = useDispatch();
  const [category, setCat] = useState("");

  const handleChange = (e) => {
    const val = e.target.value;
    setCat(val);
    dispatch(setCategory(val));
  };

  return (
    <Card className="p-3 shadow-sm">
      <h6 className="mb-2">Filter by Category</h6>
      <Form.Select value={category} onChange={handleChange}>
        <option value="">All</option>
        <option value="shoes">Shoes</option>
        <option value="dress">Dress</option>
        <option value="tops">Tops</option>
        <option value="bottoms">Bottoms</option>
        {/* Add your categories here */}
      </Form.Select>
    </Card>
  );
}

export default ProductFilter;
