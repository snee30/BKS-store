import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Row, Col, Button, ListGroup, Card, Image } from "react-bootstrap";
import { useSelector, useDispatch } from "react-redux";
import { useCreateOrderMutation } from "../slices/ordersApiSlice";
import { clearCartItems } from "../slices/cartSlice";
import { toast } from "react-toastify";
import Loader from "../components/Loader";
import CheckoutSteps from "../components/CheckoutSteps";
import { FaIndianRupeeSign } from "react-icons/fa6";
import Meta from "../components/Meta";
import { addCurrency } from "../utils/addCurrency";
import axios from "axios";

const PlaceOrderPage = () => {
  const {
    cartItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = useSelector((state) => state.cart);
  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    if (!shippingAddress) {
      navigate("/shipping");
    }
    if (!paymentMethod) {
      navigate("/payment");
    }
  }, [shippingAddress, paymentMethod, navigate]);

  const checkoutHandle = async (e) => {
    e.preventDefault();

    const res = await createOrder({
      cartItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    }).unwrap();
    dispatch(clearCartItems());
    // checkoutHandle();
    try {
      toast.loading("Redirecting to esewa");

      const res = await axios.post(
        "http://localhost:5000/api/v1/payment/esewa",
        {
          amount: totalPrice,
        }
      );

      const { paymentUrl, params } = res.data;

      const form = document.createElement("form");
      form.method = "POST";
      form.action = paymentUrl;
      form.style.display = "none";

      const addField = (name, value) => {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        form.appendChild(input);
      };

      addField("amount", params.amount);
      addField("tax_amount", params.tax_amount);
      addField("total_amount", params.total_amount);
      addField("transaction_uuid", params.transaction_uuid);
      addField("product_code", params.product_code);
      addField("product_service_charge", params.product_service_charge);
      addField("product_delivery_charge", params.product_delivery_charge);
      addField("signed_field_names", params.signed_field_names);
      addField("signature", params.signature);
      addField("success_url", params.success_url);
      addField("failure_url", params.failure_url);

      document.body.appendChild(form);
      form.submit();

      toast.dismiss(); // Remove loading toast
    } catch (error) {
      toast.dismiss();
      toast.error(
        error?.response?.data?.message ||
          "Failed to initiate payment. Please try again."
      );
      console.log(error);
    }
  };

  const placeOrderHandler = async () => {
    try {
    } catch (error) {
      toast.error(error?.data?.message || error.error);
    }
  };
  return (
    <>
      <CheckoutSteps step1 step2 step3 step4 />
      <Meta title={"Place Order"} />
      <Row>
        <Col md={8}>
          <ListGroup variant="flush">
            <ListGroup.Item>
              <h2>Shipping </h2>
              <strong>Address:</strong> {shippingAddress.address},{" "}
              {shippingAddress.city}, {shippingAddress.postalCode},{" "}
              {shippingAddress.country}
            </ListGroup.Item>
            <ListGroup.Item>
              <h2>Payment Method </h2>
              <strong>Method:</strong> esewa
            </ListGroup.Item>
            <ListGroup.Item>
              <h2>Order Items </h2>
              <ListGroup variant="flush">
                {cartItems.map((item) => (
                  <ListGroup.Item key={item._id}>
                    <Row>
                      <Col md={2}>
                        <Image src={item.image} alt={item.name} fluid rounded />
                      </Col>
                      <Col md={6}>
                        <Link
                          to={`/product/${item._id}`}
                          className="product-title text-dark"
                          style={{ textDecoration: "none" }}
                        >
                          {item.name}
                        </Link>
                      </Col>
                      <Col md={4}>
                        {item.qty} x {addCurrency(item.price)} ={" "}
                        {addCurrency(item.qty * item.price)}
                      </Col>
                    </Row>
                  </ListGroup.Item>
                ))}
              </ListGroup>
            </ListGroup.Item>
          </ListGroup>
        </Col>
        <Col md={4}>
          <form onSubmit={checkoutHandle}>
            <Card>
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <h2>Order Summary</h2>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Row>
                    <Col>Items:</Col>
                    <Col>{addCurrency(Number(itemsPrice))}</Col>
                  </Row>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Row>
                    <Col>Shipping:</Col>
                    <Col>{addCurrency(Number(shippingPrice))}</Col>
                  </Row>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Row>
                    <Col>Tax:</Col>
                    <Col>{addCurrency(Number(taxPrice))}</Col>
                  </Row>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Row>
                    <Col>Total:</Col>
                    <Col>{addCurrency(Number(totalPrice))}</Col>
                  </Row>
                </ListGroup.Item>
                <ListGroup.Item>
                  <Button
                    className="w-100"
                    variant="warning"
                    disabled={cartItems.length === 0 || isLoading}
                    // onClick={placeOrderHandler}
                    type="submit"
                  >
                    Place Order
                  </Button>
                </ListGroup.Item>
              </ListGroup>
            </Card>
          </form>
        </Col>
      </Row>
    </>
  );
};

export default PlaceOrderPage;
