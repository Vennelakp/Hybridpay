package com.hybridpay;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import com.hybridpay.utils.NetworkUtil;
import com.google.firebase.auth.FirebaseAuth;
import androidx.work.Constraints;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import com.hybridpay.workers.SyncWorker;
import java.util.concurrent.TimeUnit;

public class DashboardActivity extends AppCompatActivity {

    private View statusIndicator;
    private TextView statusText;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_dashboard);

        statusIndicator = findViewById(R.id.statusIndicator);
        statusText = findViewById(R.id.statusText);

        updateNetworkStatus();

        // Seed dummy data for demo purposes
        if (FirebaseAuth.getInstance().getCurrentUser() != null) {
            com.hybridpay.utils.MockDataGenerator.seedDatabase(new com.hybridpay.utils.DatabaseHelper(this), 
                FirebaseAuth.getInstance().getCurrentUser().getUid());
        }

        findViewById(R.id.payCard).setOnClickListener(v -> startActivity(new Intent(this, PaymentActivity.class)));
        findViewById(R.id.historyCard).setOnClickListener(v -> startActivity(new Intent(this, TransactionHistoryActivity.class)));

        scheduleSync();
    }

    private void scheduleSync() {
        Constraints constraints = new Constraints.Builder()
                .setRequiredNetworkType(NetworkType.CONNECTED)
                .build();

        PeriodicWorkRequest syncRequest = new PeriodicWorkRequest.Builder(SyncWorker.class, 15, TimeUnit.MINUTES)
                .setConstraints(constraints)
                .build();

        WorkManager.getInstance(this).enqueue(syncRequest);
    }

    private void updateNetworkStatus() {
        if (NetworkUtil.isConnected(this)) {
            statusIndicator.setBackgroundResource(R.drawable.dot_green);
            statusText.setText("Online");
        } else {
            statusIndicator.setBackgroundResource(R.drawable.dot_red);
            statusText.setText("Offline");
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateNetworkStatus();
    }
}
