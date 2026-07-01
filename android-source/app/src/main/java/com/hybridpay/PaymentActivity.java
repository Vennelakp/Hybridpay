package com.hybridpay;

import android.content.ContentValues;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import com.hybridpay.utils.DatabaseHelper;
import com.hybridpay.utils.NetworkUtil;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.FirebaseFirestore;
import java.util.HashMap;
import java.util.Map;
import java.util.Random;

public class PaymentActivity extends AppCompatActivity {

    private EditText merchantEdit, amountEdit;
    private FirebaseFirestore db;
    private FirebaseAuth mAuth;
    private DatabaseHelper dbHelper;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_payment);

        db = FirebaseFirestore.getInstance();
        mAuth = FirebaseAuth.getInstance();
        dbHelper = new DatabaseHelper(this);

        merchantEdit = findViewById(R.id.merchantEdit);
        amountEdit = findViewById(R.id.amountEdit);
        Button payBtn = findViewById(R.id.payBtn);

        payBtn.setOnClickListener(v -> processPayment());
    }

    private void processPayment() {
        String merchant = merchantEdit.getText().toString();
        String amountStr = amountEdit.getText().toString();

        if (merchant.isEmpty() || amountStr.isEmpty()) return;

        double amount = Double.parseDouble(amountStr);
        String userId = mAuth.getCurrentUser().getUid();
        long timestamp = System.currentTimeMillis();

        if (NetworkUtil.isConnected(this)) {
            // Online Payment
            String txnId = db.collection("transactions").document().getId();
            saveToFirestore(txnId, userId, merchant, amount, timestamp, "Completed");
        } else {
            // Offline Payment
            String txnId = "TXN" + (100000 + new Random().nextInt(900000));
            saveToLocalDB(txnId, userId, merchant, amount, timestamp, "Pending");
            Toast.makeText(this, "Offline Payment Successful. ID: " + txnId, Toast.LENGTH_LONG).show();
        }
    }

    private void saveToFirestore(String txnId, String userId, String merchant, double amount, long timestamp, String status) {
        Map<String, Object> txn = new HashMap<>();
        txn.put("transactionId", txnId);
        txn.put("userId", userId);
        txn.put("merchantName", merchant);
        txn.put("amount", amount);
        txn.put("timestamp", timestamp);
        txn.put("status", status);

        db.collection("transactions").document(txnId)
            .set(txn)
            .addOnSuccessListener(aVoid -> {
                Toast.makeText(this, "Payment Successful", Toast.LENGTH_SHORT).show();
                finish();
            });
    }

    private void saveToLocalDB(String txnId, String userId, String merchant, double amount, long timestamp, String status) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put("transactionId", txnId);
        values.put("userId", userId);
        values.put("merchantName", merchant);
        values.put("amount", amount);
        values.put("timestamp", timestamp);
        values.put("status", status);
        db.insert("transactions", null, values);
        finish();
    }
}
