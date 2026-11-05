import { z } from "zod";

export const orderRequestSchema = z.object({
  name: z.string().trim().min(2, "Full name is required.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9][0-9\s()-]{6,19}$/, "A valid phone number is required."),
  email: z.string().trim().email("A valid email address is required.").max(180),
  location: z.string().trim().min(5, "Exact location is required.").max(500),
  productId: z.string().trim().min(1, "Product is required."),
  quantity: z.coerce.number().int().min(1).max(10),
});

export type OrderRequest = z.infer<typeof orderRequestSchema>;

export type OrderRecord = OrderRequest & {
  orderId: string;
  dateTime: string;
  productName: string;
  pricePerPiece: number;
  totalPrice: number;
  paymentMethod: "Cash On Delivery";
  orderStatus: "New Order";
  notes: "";
};
