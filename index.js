const express = require('express');
const bodyParser = require('body-parser');
const { startTransaction, commitTransaction, rollbackTransaction } = require('./services/ledger');

const app = express();
app.use(bodyParser.json());

app.post('/transfer', async (req, res) => {
  const { from, to, amount } = req.body;

  const transaction = startTransaction();

  try {
    transaction.debit(from, amount);
    transaction.credit(to, amount);

    commitTransaction(transaction);
    res.status(200).json({ message: 'Transaction successful', transaction });
  } catch (error) {
    rollbackTransaction(transaction);
    res.status(400).json({ message: 'Transaction failed, rolled back', error: error.message });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));
