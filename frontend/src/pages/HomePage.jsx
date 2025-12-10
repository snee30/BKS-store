import React, { useEffect, useState } from "react";
import { Row, Col } from "react-bootstrap";
import { useGetProductsQuery } from "../slices/productsApiSlice";
import { useSelector } from "react-redux";

import Product from "../components/Product";
import Loader from "../components/Loader";
import Message from "../components/Message";
import Paginate from "../components/Paginate";
import ProductCarousel from "../components/ProductCarousel";
import Meta from "../components/Meta";
import ProductFilter from "../components/ProductFilter";

const HomePage = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(4); // number of products per page
  const [skip, setSkip] = useState(0);

  // Get search and category filters from Redux store
  const { search } = useSelector((state) => state.search);
  const { category } = useSelector((state) => state.filters);

  // Fetch products with pagination and search (no category param here)
  const { data, isLoading, error } = useGetProductsQuery({
    limit,
    skip,
    search,
  });

  // Update total and totalPage when data changes
  useEffect(() => {
    if (data) {
      setTotal(data.total);
      setTotalPage(Math.ceil(data.total / limit));
    }
  }, [data, limit]);

  // Update skip when currentPage changes
  useEffect(() => {
    setSkip((currentPage - 1) * limit);
  }, [currentPage, limit]);

  // Client-side filtering by category
  const filteredProducts = data?.products
    ? category
      ? data.products.filter(
          (product) => product.category.toLowerCase() === category.toLowerCase()
        )
      : data.products
    : [];

  const pageHandler = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPage && pageNum !== currentPage) {
      setCurrentPage(pageNum);
    }
  };

  return (
    <>
      {isLoading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">
          {error?.data?.message || error.error}
        </Message>
      ) : (
        <>
          {!search && !category && <ProductCarousel />}
          <Meta />
          <h1>Latest Products</h1>

          {/* Filter component */}
          <ProductFilter />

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

          {totalPage > 1 && !search && (
            <Paginate
              currentPage={currentPage}
              totalPage={totalPage}
              pageHandler={pageHandler}
            />
          )}
        </>
      )}
    </>
  );
};

export default HomePage;
