import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import axios from "axios";

admin.initializeApp();
const db = admin.firestore();

// ✅ Helper: Get OAuth Token from Safaricom (Using modern .env variables)
async function getAccessToken(): Promise<string> {
  const consumerKey = process.env.MPESA_CONSUMER_KEY || "";
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET || "";
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString(
    "base64",
  );

  const res = await axios.get(
    "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
    {
      headers: { Authorization: `Basic ${auth}` },
    },
  );
  return res.data.access_token;
}

// ✅ Endpoint 1: Trigger the STK Push (Called from your React App)
exports.stkPush = functions.https.onCall(async (request, context) => {
  // ✅ FIX: Extract phone and amount from request.data
  const { phone, amount } = request.data;

  const token = await getAccessToken();
  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, -3);

  const passkey = process.env.MPESA_PASSKEY || "";
  const paybill = process.env.MPESA_PAYBILL || "";

  const password = Buffer.from(`${paybill}${passkey}${timestamp}`).toString(
    "base64",
  );

  // ⚠️ IMPORTANT: Verify 'muzuri-beauty' is your EXACT Firebase Project ID!
  const callBackURL =
    "https://us-central1-muzuri-beauty.cloudfunctions.net/mpesaCallback";

  const payload = {
    BusinessShortCode: paybill,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: Math.round(amount),
    PartyA: phone,
    PartyB: paybill,
    PhoneNumber: phone,
    CallBackURL: callBackURL,
    AccountReference: "MuzuriBeauty",
    TransactionDesc: "Payment for order",
  };

  try {
    const res = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      payload,
      { headers: { Authorization: `Bearer ${token}` } },
    );
    return res.data;
  } catch (error: any) {
    console.error("STK Push Error:", error.response?.data || error.message);
    throw new functions.https.HttpsError("internal", error.message);
  }
});

// ✅ Endpoint 2: The Callback (Safaricom calls this when user enters PIN)
exports.mpesaCallback = functions.https.onRequest(async (req, res) => {
  try {
    const body = req.body;
    const result = body.Body.stkCallback;
    const resultCode = result.ResultCode;
    const checkoutRequestID = result.CheckoutRequestID;

    if (resultCode === 0) {
      // Payment Successful! Find the order and update it
      const metadata = result.CallbackMetadata.Item;
      const mpesaReceiptNumber = metadata.find(
        (m: any) => m.Name === "MpesaReceiptNumber",
      )?.Value;

      const orderSnapshot = await db
        .collection("orders")
        .where("checkoutRequestID", "==", checkoutRequestID)
        .get();

      if (!orderSnapshot.empty) {
        const orderDoc = orderSnapshot.docs[0];
        await orderDoc.ref.update({
          status: "paid",
          mpesaReceiptNumber: mpesaReceiptNumber,
          paidAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    } else {
      console.log("M-Pesa Failed:", result.ResultDesc);
    }

    res.status(200).send("OK");
  } catch (error) {
    console.error("Callback Error:", error);
    res.status(500).send("Error");
  }
});
