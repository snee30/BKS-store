// src/pages/ProductListScreen.jsx
import React from "react";
import { Row, Col } from "react-bootstrap";
import { useSelector } from "react-redux";
import SearchBox from "../components/SearchBox";
import ProductFilter from "../components/ProductFilter";
import Product from "../components/Product";

const ProductListScreen = ({ products }) => {
  // Get category filter from Redux state
  const { category } = useSelector(
    (state) => state.filters || { category: "" }
  );

  // Filter products by selected category
  const filteredProducts = (products || []).filter((product) =>
    category ? product.category === category : true
  );

  console.log("Current category filter from Redux:", category);

  return (
    <>
      <div className="mb-3">
        <SearchBox />
      </div>

      <Row>
        {/* Filter sidebar */}
        <Col md={3}>
          <ProductFilter />
        </Col>

        {/* Product grid */}
        <Col md={9}>
          <Row>
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <Col key={product._id} sm={12} md={6} lg={4} xl={3}>
                  <Product product={product} />
                </Col>
              ))
            ) : (
              <p>No products found.</p>
            )}
          </Row>
        </Col>
      </Row>
    </>
  );
};

export default ProductListScreen;
