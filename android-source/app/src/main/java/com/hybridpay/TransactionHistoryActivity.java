package com.hybridpay;

import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.hybridpay.adapters.TransactionAdapter;
import com.hybridpay.models.TransactionModel;
import com.hybridpay.utils.DatabaseHelper;
import com.google.firebase.auth.FirebaseAuth;
import com.google.firebase.firestore.FirebaseFirestore;
import com.google.firebase.firestore.Query;
import java.util.ArrayList;
import java.util.List;

public class TransactionHistoryActivity extends AppCompatActivity {

    private RecyclerView recyclerView;
    private TransactionAdapter adapter;
    private List<TransactionModel> transactionList;
    private FirebaseFirestore db;
    private DatabaseHelper dbHelper;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_transactions);

        recyclerView = findViewById(R.id.recyclerView);
        recyclerView.setLayoutManager(new LinearLayoutManager(this));
        transactionList = new ArrayList<>();
        adapter = new TransactionAdapter(transactionList);
        recyclerView.setAdapter(adapter);

        db = FirebaseFirestore.getInstance();
        dbHelper = new DatabaseHelper(this);

        loadTransactions();
    }

    private void loadTransactions() {
        // Load from Local DB (Pending)
        SQLiteDatabase localDb = dbHelper.getReadableDatabase();
        Cursor cursor = localDb.query("transactions", null, null, null, null, null, "timestamp DESC");
        while (cursor.moveToNext()) {
            TransactionModel txn = new TransactionModel(
                cursor.getString(cursor.getColumnIndex("transactionId")),
                cursor.getString(cursor.getColumnIndex("userId")),
                cursor.getString(cursor.getColumnIndex("merchantName")),
                cursor.getDouble(cursor.getColumnIndex("amount")),
                cursor.getLong(cursor.getColumnIndex("timestamp")),
                cursor.getString(cursor.getColumnIndex("status"))
            );
            transactionList.add(txn);
        }
        cursor.close();
        adapter.notifyDataSetChanged();

        // Load from Firestore (Completed)
        String userId = FirebaseAuth.getInstance().getCurrentUser().getUid();
        db.collection("transactions")
            .whereEqualTo("userId", userId)
            .orderBy("timestamp", Query.Direction.DESC)
            .get()
            .addOnSuccessListener(queryDocumentSnapshots -> {
                transactionList.addAll(queryDocumentSnapshots.toObjects(TransactionModel.class));
                adapter.notifyDataSetChanged();
            });
    }
}
