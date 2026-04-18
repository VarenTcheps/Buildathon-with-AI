import pandas as pd
import random
from datetime import datetime, timedelta

def generate_sample_transactions(user_id, num_transactions=100):
    """Generates sample mobile money transactions for a user."""
    transactions = []
    start_date = datetime.now() - timedelta(days=90)
    for i in range(num_transactions):
        date = start_date + timedelta(days=random.randint(0, 89))
        transaction_type = random.choice(['send', 'receive', 'pay_bill', 'deposit'])
        amount = round(random.uniform(50, 2000), 2) # Simulate varied amounts
        description = f"{transaction_type} transaction {i}"
        transactions.append({
            'user_id': user_id,
            'date': date.strftime('%Y-%m-%d %H:%M:%S'),
            'type': transaction_type,
            'amount': amount,
            'status': 'completed'
        })
    return pd.DataFrame(transactions)

def calculate_trust_score(transactions_df):
    """
    Calculates a 'Trust Score' based on simulated mobile money transaction data.
    For prototype:
    - Consistency of transactions (more frequent = higher)
    - Balance of send/receive (less imbalance = higher)
    - Regularity of bill payments (if applicable, higher impact)
    - Avoiding negative balances/failed transactions (not directly in this sample, but implied)
    """
    if transactions_df.empty:
        return 300 # Base score

    # Feature 1: Transaction Frequency
    num_days = (pd.to_datetime(transactions_df['date']).max() - pd.to_datetime(transactions_df['date']).min()).days + 1
    if num_days == 0: num_days = 1 # Avoid division by zero for very few transactions
    transactions_per_day = len(transactions_df) / num_days
    frequency_score = min(transactions_per_day * 50, 300) # Max 300 for frequency

    # Feature 2: Balance of incoming vs. outgoing
    total_received = transactions_df[transactions_df['type'].isin(['receive', 'deposit'])]['amount'].sum()
    total_sent = transactions_df[transactions_df['type'].isin(['send', 'pay_bill'])]['amount'].sum()

    if total_received + total_sent == 0:
        balance_ratio = 1 # No transactions, neutral
    else:
        balance_ratio = 1 - abs(total_received - total_sent) / (total_received + total_sent)
    balance_score = balance_ratio * 300

    # Feature 3: Regularity (simplified - more transactions means more regularity)
    regularity_score = min(len(transactions_df) * 2, 200) # Max 200 for regularity

    # Combine scores (weighted average)
    trust_score = 300 + (frequency_score * 0.4) + (balance_score * 0.3) + (regularity_score * 0.3)
    
    # Cap the score between 300 and 850 (like FICO scores)
    trust_score = max(300, min(850, trust_score))

    return round(trust_score)

# --- Sample Usage (when run directly) ---
if __name__ == "__main__":
    user1_transactions = generate_sample_transactions('user_alpha', 150)
    user1_score = calculate_trust_score(user1_transactions)
    print(f"User Alpha's Trust Score: {user1_score}")

    user2_transactions = generate_sample_transactions('user_beta', 30)
    user2_score = calculate_trust_score(user2_transactions)
    print(f"User Beta's Trust Score: {user2_score}")

    user3_transactions = pd.DataFrame() # No transactions
    user3_score = calculate_trust_score(user3_transactions)
    print(f"User Gamma's Trust Score: {user3_score}")