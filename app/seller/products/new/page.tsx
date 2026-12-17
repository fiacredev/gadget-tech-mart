import AccountShell from "../../../components/AccountShell";
import ProductForm from "../../../components/seller/ProductForm";

export default function NewProductPage() {
  return (
    <AccountShell role="seller" title="Add a product" active="/seller/products">
      <ProductForm />
    </AccountShell>
  );
}
