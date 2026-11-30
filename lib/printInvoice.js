import toast from "react-hot-toast";

const escapeHtml = (val = "") =>
  String(val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function printOrderInvoice({ order, customer, isBangla = false }) {
  if (!order || typeof window === "undefined") return;

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`;

  const delivery = customer || order.deliveryDetails || {};
  const orderDateStr = new Date(order.createdAt || Date.now()).toLocaleString(
    isBangla ? "bn-BD" : "en-BD",
    { dateStyle: "medium", timeStyle: "short" }
  );

  const items = order.orderItems || [];
  const itemsSubtotal = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.cartQuantity) || 0),
    0
  );
  const deliveryFee = Number(order.deliveryCharge || 0);
  const grandTotal = Number(order.totalAmount || itemsSubtotal + deliveryFee);

  const statusMap = {
    pending: isBangla ? "পেন্ডিং" : "Pending",
    processing: isBangla ? "প্রসেসিং চলছে" : "Processing",
    delivered: isBangla ? "ডেলিভারি সম্পন্ন" : "Delivered",
    cancelled: isBangla ? "বাতিল" : "Cancelled",
  };
  const statusLabel =
    statusMap[order.orderStatus] || (isBangla ? "কনফার্মড" : "Confirmed");

  const rowsHtml = items
    .map((item, idx) => {
      const populated = typeof item.product_id === "object" ? item.product_id : null;
      const itemName =
        (isBangla
          ? populated?.name?.bn || populated?.name?.en
          : populated?.name?.en || populated?.name?.bn) || item.name;
      return `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #ece5d8;color:#5b6759;">${idx + 1}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ece5d8;font-weight:600;color:#162d1b;">${escapeHtml(
        itemName
      )}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ece5d8;text-align:center;">${Number(
        item.cartQuantity || 0
      )}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ece5d8;text-align:right;">${escapeHtml(
        formatPrice(item.price)
      )}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #ece5d8;text-align:right;font-weight:700;color:#183d23;">${escapeHtml(
        formatPrice((Number(item.price) || 0) * (Number(item.cartQuantity) || 0))
      )}</td>
        </tr>`;
    })
    .join("");

  const addressParts = [delivery.address, delivery.thana, delivery.district]
    .filter(Boolean)
    .join(", ");

  const invoiceHtml = `<!DOCTYPE html>
<html lang="${isBangla ? "bn" : "en"}">
<head>
  <meta charset="UTF-8" />
  <title>Invoice - ${escapeHtml(order.tran_id)} | Pure Hill Glow</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1d2b1f; background: #ffffff; }
    .sheet { max-width: 760px; margin: 0 auto; border: 1px solid #e5dcc9; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(120deg, #163a21 0%, #244f2e 100%); color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
    .brand h1 { margin: 0; font-size: 22px; letter-spacing: 0.04em; }
    .brand p { margin: 4px 0 0; font-size: 12px; color: #dbe9d6; }
    .inv-badge { text-align: right; }
    .inv-badge span { display: inline-block; background: rgba(255,255,255,0.16); padding: 4px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; }
    .inv-badge p { margin: 8px 0 0; font-size: 12px; font-family: monospace; color: #f4e6c2; }
    .body { padding: 24px 28px; }
    .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 22px; padding: 14px 16px; background: #faf7f0; border: 1px solid #efe8da; border-radius: 12px; font-size: 12px; line-height: 1.6; }
    .meta-title { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #6b7565; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px; }
    th { text-align: left; padding: 10px 8px; background: #f3f7f0; border-bottom: 2px solid #d5e2ce; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #203c28; }
    .totals { margin-left: auto; width: 280px; font-size: 13px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; color: #475546; }
    .totals-grand { display: flex; justify-content: space-between; padding: 10px 12px; margin-top: 6px; background: #edf4e8; border-radius: 10px; font-size: 15px; font-weight: 800; color: #163a21; }
    .footer { border-top: 1px dashed #ddd3c0; margin-top: 24px; padding-top: 14px; text-align: center; font-size: 11px; color: #677465; }
    @media print {
      body { padding: 0; }
      .sheet { border: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div class="brand">
        <h1>PURE HILL GLOW</h1>
        <p>${isBangla ? "বান্দরবানের খাঁটি প্রাকৃতিক স্কিনকেয়ার" : "Authentic Natural Skincare from Bandarban"}</p>
        <p>Bandarban, Bangladesh • +880 1762-144200</p>
      </div>
      <div class="inv-badge">
        <span>${isBangla ? "ইনভয়েস / INVOICE" : "INVOICE"}</span>
        <p>${escapeHtml(order.tran_id)}</p>
        <p style="font-family:sans-serif;color:#dbe9d6;margin-top:4px;">${escapeHtml(orderDateStr)}</p>
      </div>
    </div>
    <div class="body">
      <div class="meta-grid">
        <div>
          <div class="meta-title">${isBangla ? "গ্রাহকের তথ্য" : "Bill & Ship To"}</div>
          <div style="font-weight:700;color:#162d1b;">${escapeHtml(delivery.name || "Customer")}</div>
          <div>${escapeHtml(delivery.phone || "")}</div>
          <div>${escapeHtml(addressParts)}</div>
          ${delivery.note ? `<div style="margin-top:4px;color:#556352;">Note: ${escapeHtml(delivery.note)}</div>` : ""}
        </div>
        <div>
          <div class="meta-title">${isBangla ? "অর্ডার ও পেমেন্ট তথ্য" : "Order & Payment"}</div>
          <div><strong>${isBangla ? "পেমেন্ট পদ্ধতি" : "Payment Method"}:</strong> ${isBangla ? "ক্যাশ অন ডেলিভারি (COD)" : "Cash on Delivery (COD)"
    }</div>
          <div><strong>${isBangla ? "অর্ডার স্ট্যাটাস" : "Order Status"}:</strong> ${escapeHtml(
      statusLabel
    )}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="width:36px;">#</th>
            <th>${isBangla ? "পণ্যের নাম" : "Product"}</th>
            <th style="text-align:center;width:64px;">${isBangla ? "পরিমাণ" : "Qty"}</th>
            <th style="text-align:right;width:100px;">${isBangla ? "দাম" : "Price"}</th>
            <th style="text-align:right;width:110px;">${isBangla ? "মোট" : "Total"}</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>

      <div class="totals">
        <div class="totals-row">
          <span>${isBangla ? "সাবটোটাল" : "Subtotal"}</span>
          <strong>${escapeHtml(formatPrice(itemsSubtotal))}</strong>
        </div>
        <div class="totals-row">
          <span>${isBangla ? "ডেলিভারি চার্জ" : "Delivery Charge"}</span>
          <strong>${escapeHtml(formatPrice(deliveryFee))}</strong>
        </div>
        <div class="totals-grand">
          <span>${isBangla ? "সর্বমোট (COD)" : "Grand Total (COD)"}</span>
          <span>${escapeHtml(formatPrice(grandTotal))}</span>
        </div>
      </div>

      <div class="footer">
        ${isBangla
      ? "পিওর হিল গ্লো-এর সাথে কেনাকাটার জন্য ধন্যবাদ! পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করুন।"
      : "Thank you for shopping with Pure Hill Glow! Please inspect your order upon delivery and pay cash to delivery personnel."
    }
      </div>
    </div>
  </div>
  <script>
    window.onload = function () {
      window.focus();
      window.print();
    };
  </script>
</body>
</html>`;

  const printWindow = window.open("", "_blank", "width=840,height=920");
  if (!printWindow) {
    toast.error(
      isBangla
        ? "পপ-আপ ব্লক করা আছে! ইনভয়েস প্রিন্ট করতে পপ-আপ অনুমতি দিন।"
        : "Pop-up blocked! Please allow pop-ups to print your invoice."
    );
    return;
  }
  printWindow.document.open();
  printWindow.document.write(invoiceHtml);
  printWindow.document.close();
}
