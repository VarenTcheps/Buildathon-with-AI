document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const onboardingSection = document.getElementById('onboarding');
    const mobileLinkSection = document.getElementById('mobileLinkSection');
    const trustScoreSection = document.getElementById('trustScoreSection');
    const transactionInsightsSection = document.getElementById('transactionInsightsSection'); // NEW
    const savvyBotSection = document.getElementById('savvyBotSection');
    const dashboardSection = document.getElementById('dashboardSection');

    const startLinkBtn = document.getElementById('startLinkBtn');
    const mobileNumberInput = document.getElementById('mobileNumberInput');
    const sendOtpBtn = document.getElementById('sendOtpBtn');
    const otpInputGroup = document.getElementById('otpInputGroup');
    const displayMobileNumber = document.getElementById('displayMobileNumber');
    const otpInput = document.getElementById('otpInput');
    const verifyOtpBtn = document.getElementById('verifyOtpBtn');
    const otpError = document.getElementById('otpError');
    const mobileLinkInfo = document.getElementById('mobileLinkInfo');
    const resendOtpLink = document.getElementById('resendOtpLink');


    const currentTrustScore = document.getElementById('currentTrustScore');
    const scoreMessage = document.getElementById('scoreMessage');
    const viewTransactionsBtn = document.getElementById('viewTransactionsBtn'); // NEW
    const goToSavvyBotBtn = document.getElementById('goToSavvyBotBtn');

    // Transaction Insights Elements (NEW)
    const totalInflowsElement = document.getElementById('totalInflows');
    const totalOutflowsElement = document.getElementById('totalOutflows');
    const insightConsistency = document.getElementById('insightConsistency');
    const insightBalance = document.getElementById('insightBalance');
    const insightRegularity = document.getElementById('insightRegularity');
    const recentTransactionsList = document.getElementById('recentTransactionsList');
    const backToScoreBtn = document.getElementById('backToScoreBtn');
    const goToSavvyBotFromInsightsBtn = document.getElementById('goToSavvyBotFromInsightsBtn');


    const chatMessages = document.getElementById('chatMessages');
    const userInput = document.getElementById('userInput');
    const sendMessageBtn = document.getElementById('sendMessageBtn');
    const viewDashboardBtn = document.getElementById('viewDashboardBtn');

    const dashboardTrustScore = document.getElementById('dashboardTrustScore');
    const dashboardSavingsGoal = document.getElementById('dashboardSavingsGoal');
    const dashboardSavingsTarget = document.getElementById('dashboardSavingsTarget');
    const dashboardCurrentSavings = document.getElementById('dashboardCurrentSavings');
    const savingsProgressBar = document.getElementById('savingsProgressBar');
    const dashboardNextAutoSaveAmount = document.getElementById('dashboardNextAutoSaveAmount');
    const dashboardNextAutoSaveDate = document.getElementById('dashboardNextAutoSaveDate');
    const resetAppBtn = document.getElementById('resetAppBtn');


    // --- State Variables (Simulated Backend Data) ---
    let userMobileNumber = null;
    let generatedOtp = null;
    let userTrustScore = null;
    let userTransactions = []; // NEW: To store simulated transactions
    let savingsGoal = {
        target: 0,
        current: 0,
        description: null
    };
    let nextAutoSave = {
        amount: 50,
        date: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
    };

    // --- Utility Functions ---
    function showSection(sectionToShow) {
        [onboardingSection, mobileLinkSection, trustScoreSection, transactionInsightsSection, savvyBotSection, dashboardSection].forEach(section => { // Updated sections list
            section.classList.remove('active');
            section.classList.add('hidden');
        });
        sectionToShow.classList.remove('hidden');
        sectionToShow.classList.add('active');
    }

    function addMessage(sender, text) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);
        messageDiv.textContent = text;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function getTrustScoreMessage(score) {
        if (score >= 750) return "Excellent! You have a very strong financial footprint. Lenders will love you.";
        if (score >= 650) return "Great! Your score shows good financial habits. Many opportunities await.";
        if (score >= 550) return "Good. Keep building your profile for even better offers.";
        if (score >= 450) return "Fair. There's room for improvement, SavvyBot can help!";
        return "Your score is developing. Consistent activity will boost it!";
    }

    // Generate a 6-digit OTP
    function generateOtp() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // NEW: Function to generate sample transactions
    function generateSampleTransactions(num_transactions = 50) {
        const transactions = [];
        const types = ['Mobile Money Send', 'Mobile Money Receive', 'Pay Merchant', 'Airtime Top-up', 'Deposit to Wallet', 'Withdraw from Agent', 'Bill Payment (Electricity)', 'Loan Repayment'];
        const inflowTypes = ['Mobile Money Receive', 'Deposit to Wallet'];
        const outflowTypes = ['Mobile Money Send', 'Pay Merchant', 'Airtime Top-up', 'Withdraw from Agent', 'Bill Payment (Electricity)', 'Loan Repayment'];

        let currentDate = new Date();
        currentDate.setDate(currentDate.getDate() - 60); // Start 60 days ago

        for (let i = 0; i < num_transactions; i++) {
            const type = types[Math.floor(Math.random() * types.length)];
            const isOutflow = outflowTypes.includes(type);
            const amount = parseFloat((Math.random() * (isOutflow ? 2000 : 3000) + 50).toFixed(2)); // Outflows generally smaller, inflows can be larger
            const date = new Date(currentDate.getTime() + Math.random() * (1000 * 60 * 60 * 24 * 59)); // Spread over 60 days

            transactions.push({
                type: type,
                amount: amount,
                isOutflow: isOutflow,
                date: date.toISOString().split('T')[0] // YYYY-MM-DD
            });
        }
        // Sort by date descending for display
        return transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    }


    // NEW: Function to render transactions and summary
    function renderTransactionInsights() {
        let totalInflows = 0;
        let totalOutflows = 0;
        recentTransactionsList.innerHTML = ''; // Clear previous transactions

        if (userTransactions.length === 0) {
            recentTransactionsList.innerHTML = '<p class="no-transactions">No recent transactions to display.</p>';
            totalInflowsElement.textContent = '$0';
            totalOutflowsElement.textContent = '$0';
            return;
        }

        userTransactions.forEach(transaction => {
            if (transaction.isOutflow) {
                totalOutflows += transaction.amount;
            } else {
                totalInflows += transaction.amount;
            }

            const transactionItem = document.createElement('div');
            transactionItem.classList.add('transaction-item');

            const amountClass = transaction.isOutflow ? 'outflow' : 'inflow';
            const sign = transaction.isOutflow ? '-' : '+';

            transactionItem.innerHTML = `
                <span class="desc">${transaction.type}</span>
                <span class="amount ${amountClass}">${sign}$${transaction.amount.toFixed(2)}</span>
                <span class="date">${new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            `;
            recentTransactionsList.appendChild(transactionItem);
        });

        totalInflowsElement.textContent = `$${totalInflows.toFixed(2)}`;
        totalOutflowsElement.textContent = `$${totalOutflows.toFixed(2)}`;

        // Update insight messages based on simulated score or simple heuristics
        if (userTrustScore >= 750) {
            insightConsistency.textContent = "Your transaction history shows excellent consistency with regular activity.";
            insightBalance.textContent = "You maintain a very healthy balance between incoming and outgoing funds, indicating strong financial management.";
            insightRegularity.textContent = "Highly regular transactions contribute significantly to your excellent score.";
        } else if (userTrustScore >= 650) {
            insightConsistency.textContent = "Good consistency in your transactions, which helps build your score.";
            insightBalance.textContent = "Your inflows and outflows are well-managed, contributing positively.";
            insightRegularity.textContent = "Regular activity is noted and positively impacts your score.";
        } else {
            insightConsistency.textContent = "More consistent transaction activity could further boost your score.";
            insightBalance.textContent = "Balancing your inflows and outflows more closely can improve your score.";
            insightRegularity.textContent = "Increasing the regularity of your transactions will help demonstrate reliability.";
        }
    }


    // --- Event Handlers ---

    // 1. Onboarding: Start Linking Process
    startLinkBtn.addEventListener('click', () => {
        showSection(mobileLinkSection);
    });

    // 2. Mobile Link: Send OTP
    sendOtpBtn.addEventListener('click', () => {
        const number = mobileNumberInput.value.trim();
        if (number.length < 10) {
            mobileLinkInfo.textContent = "Please enter a valid mobile number.";
            mobileLinkInfo.style.color = '#e74c3c';
            return;
        }

        userMobileNumber = number;
        generatedOtp = generateOtp();
        displayMobileNumber.textContent = userMobileNumber;
        mobileLinkInfo.textContent = `A 6-digit code has been "sent" to ${userMobileNumber}. (Prototype OTP: ${generatedOtp})`;
        mobileLinkInfo.style.color = '#2193b0';

        otpInputGroup.classList.remove('hidden');
        otpError.textContent = '';
        document.querySelector('.resend-otp').classList.add('hidden');
        sendOtpBtn.textContent = 'Resend OTP';
        mobileNumberInput.disabled = true;
    });

    // 3. Mobile Link: Verify OTP
    verifyOtpBtn.addEventListener('click', () => {
        const enteredOtp = otpInput.value.trim();
        if (enteredOtp === generatedOtp) {
            mobileLinkInfo.textContent = "Mobile number verified successfully! Fetching your financial footprint...";
            mobileLinkInfo.style.color = '#28a745';

            // Simulate fetching data and calculating score
            userTransactions = generateSampleTransactions(Math.floor(Math.random() * 80) + 30); // Generate 30-109 transactions
            userTrustScore = Math.floor(Math.random() * (850 - 300 + 1)) + 300;
            currentTrustScore.textContent = userTrustScore;
            scoreMessage.textContent = getTrustScoreMessage(userTrustScore);

            document.getElementById('consistencyFactor').textContent = userTrustScore > 600 ? 'Good' : 'Developing';
            document.getElementById('balanceFactor').textContent = userTrustScore > 700 ? 'Great' : 'Good';
            document.getElementById('regularityFactor').textContent = userTrustScore > 500 ? 'Excellent' : 'Good';

            setTimeout(() => {
                showSection(trustScoreSection);
            }, 1500);

        } else {
            otpError.textContent = "Invalid OTP. Please try again.";
            document.querySelector('.resend-otp').classList.remove('hidden');
        }
    });

    // Resend OTP Link
    resendOtpLink.addEventListener('click', (e) => {
        e.preventDefault();
        generatedOtp = generateOtp();
        mobileLinkInfo.textContent = `A new 6-digit code has been "sent" to ${userMobileNumber}. (Prototype OTP: ${generatedOtp})`;
        mobileLinkInfo.style.color = '#2193b0';
        otpError.textContent = '';
        otpInput.value = '';
        document.querySelector('.resend-otp').classList.add('hidden');
    });

    // NEW: View Transactions Button
    viewTransactionsBtn.addEventListener('click', () => {
        renderTransactionInsights();
        showSection(transactionInsightsSection);
    });

    // NEW: Back to Trust Score from Insights
    backToScoreBtn.addEventListener('click', () => {
        showSection(trustScoreSection);
    });

    // NEW: Go to SavvyBot from Insights
    goToSavvyBotFromInsightsBtn.addEventListener('click', () => {
        showSection(savvyBotSection);
    });


    // 4. Trust Score: Go to SavvyBot (Existing, now also from insights)
    goToSavvyBotBtn.addEventListener('click', () => {
        showSection(savvyBotSection);
    });

    // 5. SavvyBot Interaction
    sendMessageBtn.addEventListener('click', () => handleUserInput());
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleUserInput();
        }
    });

    function handleUserInput() {
        const message = userInput.value.trim();
        if (message) {
            addMessage('user', message);
            userInput.value = '';

            setTimeout(() => {
                if (message.toLowerCase().includes('save') && message.toLowerCase().includes('for')) {
                    const match = message.match(/save\s*\$*(\d+)\s*(?:for\s*(.*))/i);
                    if (match && match[1]) {
                        savingsGoal.target = parseInt(match[1]);
                        savingsGoal.description = match[2] ? match[2].trim() : "your goal";
                        addMessage('bot', `Awesome! So your goal is to save $${savingsGoal.target} for ${savingsGoal.description}. I'll help you get there!`);
                        addMessage('bot', `Based on your Trust Score (${userTrustScore}), I recommend an auto-save of $${nextAutoSave.amount} every few days. You can adjust this later.`);
                    } else {
                        addMessage('bot', "Tell me more about your savings goal. Like 'Save $X for Y'.");
                    }
                } else if (message.toLowerCase().includes('hello') || message.toLowerCase().includes('hi')) {
                    addMessage('bot', "Hello! How can I assist you with your savings today?");
                } else {
                    addMessage('bot', "I'm still learning! Can you tell me your goal, like 'Save $200 for a new bike'?");
                }
            }, 800);
        }
    }

    // 6. SavvyBot: Go to Dashboard
    viewDashboardBtn.addEventListener('click', () => {
        if (savingsGoal.target > 0) {
            savingsGoal.current = Math.min(savingsGoal.target, Math.floor(savingsGoal.target * (userTrustScore / 1000)));
            if (savingsGoal.current === 0 && userTrustScore > 300) {
                savingsGoal.current = Math.min(savingsGoal.target, Math.floor(savingsGoal.target * 0.05));
            }
            if (savingsGoal.current < nextAutoSave.amount && savingsGoal.current > 0) {
                savingsGoal.current = Math.min(savingsGoal.target, savingsGoal.current + nextAutoSave.amount);
            } else if (savingsGoal.current === 0) {
                savingsGoal.current = Math.min(savingsGoal.target, nextAutoSave.amount);
            }
        }

        dashboardTrustScore.textContent = userTrustScore;
        dashboardSavingsGoal.textContent = `$${savingsGoal.target}`;
        dashboardSavingsTarget.textContent = savingsGoal.description || 'Not Set';
        dashboardCurrentSavings.textContent = `$${savingsGoal.current}`;

        const progress = savingsGoal.target > 0 ? (savingsGoal.current / savingsGoal.target) * 100 : 0;
        savingsProgressBar.style.width = `${progress}%`;

        dashboardNextAutoSaveAmount.textContent = `$${nextAutoSave.amount}`;
        dashboardNextAutoSaveDate.textContent = nextAutoSave.date;

        showSection(dashboardSection);
    });

    // 7. Dashboard: Reset
    resetAppBtn.addEventListener('click', () => {
        userMobileNumber = null;
        generatedOtp = null;
        userTrustScore = null;
        userTransactions = []; // Reset transactions
        savingsGoal = { target: 0, current: 0, description: null };
        nextAutoSave.amount = 50;
        nextAutoSave.date = new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

        mobileNumberInput.value = '';
        mobileNumberInput.disabled = false;
        sendOtpBtn.textContent = 'Send OTP';
        otpInput.value = '';
        otpInputGroup.classList.add('hidden');
        otpError.textContent = '';
        mobileLinkInfo.textContent = '';
        document.querySelector('.resend-otp').classList.add('hidden');

        chatMessages.innerHTML = `
            <div class="message bot">
                Hi there! I'm SavvyBot. I can help you save money effortlessly. What's your savings goal?
            </div>
        `;
        userInput.value = '';

        showSection(onboardingSection);
    });

    // Initial load: show onboarding
    showSection(onboardingSection);
});