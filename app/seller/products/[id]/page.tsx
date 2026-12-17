"use client";

import { useEffect, useState } from "react";
import AccountShell from "../../../components/AccountShell";
import ProductForm from "../../../components/seller/ProductForm";
import { useAuth } from "../../../lib/Auth";
import { ApiError, sellerApi, type Product } from "../../../lib/api";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AccountShell role="seller" title="Edit product" active="/seller/products">
      <EditProduct params={params} />
    </AccountShell>
  );
}

function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { ready, seller } = useAuth();
  const [id, setId] = useState<string | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    params.then((value) => setId(value.id));
  }, [params]);

  useEffect(() => {
    if (!ready || !seller || !id) return;
    sellerApi.getProduct(id)
      .then(setProduct)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : "Could not load this product."))
      .finally(() => setLoading(false));
  }, [ready, seller, id]);

  if (loading) return <div className="h-96 animate-pulse rounded-2xl bg-surface" />;
  if (!product) return <p className="rounded-xl bg-red-50 p-4 text-xs text-red-600">{error ?? "Product not found."}</p>;

  return <ProductForm product={product} />;
}
