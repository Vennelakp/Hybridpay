package com.hybridpay.adapters;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import com.hybridpay.R;
import com.hybridpay.models.TransactionModel;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class TransactionAdapter extends RecyclerView.Adapter<TransactionAdapter.ViewHolder> {

    private List<TransactionModel> transactionList;

    public TransactionAdapter(List<TransactionModel> transactionList) {
        this.transactionList = transactionList;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_transaction, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        TransactionModel txn = transactionList.get(position);
        holder.merchantName.setText(txn.merchantName);
        holder.amount.setText("₹" + txn.amount);
        holder.txnId.setText("ID: " + txn.transactionId);
        
        SimpleDateFormat sdf = new SimpleDateFormat("dd MMM yyyy, hh:mm a", Locale.getDefault());
        holder.timestamp.setText(sdf.format(new Date(txn.timestamp)));

        holder.status.setText(txn.status);
        if (txn.status.equals("Completed")) {
            holder.status.setTextColor(holder.itemView.getContext().getResources().getColor(android.R.color.holo_green_dark));
        } else {
            holder.status.setTextColor(holder.itemView.getContext().getResources().getColor(android.R.color.holo_orange_dark));
        }
    }

    @Override
    public int getItemCount() {
        return transactionList.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView merchantName, amount, txnId, timestamp, status;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            merchantName = itemView.findViewById(R.id.merchantName);
            amount = itemView.findViewById(R.id.amount);
            txnId = itemView.findViewById(R.id.txnId);
            timestamp = itemView.findViewById(R.id.timestamp);
            status = itemView.findViewById(R.id.status);
        }
    }
}
