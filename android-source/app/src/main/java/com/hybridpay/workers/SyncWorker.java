package com.hybridpay.workers;

import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import com.hybridpay.utils.DatabaseHelper;
import com.google.firebase.firestore.FirebaseFirestore;
import java.util.HashMap;
import java.util.Map;

public class SyncWorker extends Worker {

    public SyncWorker(@NonNull Context context, @NonNull WorkerParameters workerParams) {
        super(context, workerParams);
    }

    @NonNull
    @Override
    public Result doWork() {
        DatabaseHelper dbHelper = new DatabaseHelper(getApplicationContext());
        SQLiteDatabase db = dbHelper.getReadableDatabase();
        FirebaseFirestore firestore = FirebaseFirestore.getInstance();

        Cursor cursor = db.query("transactions", null, "status=?", new String[]{"Pending"}, null, null, null);
        
        while (cursor.moveToNext()) {
            String txnId = cursor.getString(cursor.getColumnIndex("transactionId"));
            Map<String, Object> txn = new HashMap<>();
            txn.put("transactionId", txnId);
            txn.put("userId", cursor.getString(cursor.getColumnIndex("userId")));
            txn.put("merchantName", cursor.getString(cursor.getColumnIndex("merchantName")));
            txn.put("amount", cursor.getDouble(cursor.getColumnIndex("amount")));
            txn.put("timestamp", cursor.getLong(cursor.getColumnIndex("timestamp")));
            txn.put("status", "Completed");

            firestore.collection("transactions").document(txnId).set(txn);
            
            // Update local status
            SQLiteDatabase writeDb = dbHelper.getWritableDatabase();
            writeDb.execSQL("UPDATE transactions SET status='Completed' WHERE transactionId=?", new Object[]{txnId});
        }
        cursor.close();

        return Result.success();
    }
}
