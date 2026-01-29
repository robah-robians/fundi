-- Customer Care Tables for FundiPro

-- Create customer_care_conversations table
CREATE TABLE IF NOT EXISTS customer_care_conversations (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  user_id VARCHAR(36) NOT NULL,
  user_role ENUM('client', 'provider') NOT NULL,
  status ENUM('active', 'closed') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create customer_care_messages table
CREATE TABLE IF NOT EXISTS customer_care_messages (
  id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  conversation_id VARCHAR(36) NOT NULL,
  sender_id VARCHAR(36) NOT NULL,
  sender_role ENUM('client', 'provider', 'admin') NOT NULL,
  message TEXT NOT NULL,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conversation_id) REFERENCES customer_care_conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Add indexes for better performance
CREATE INDEX idx_conversations_user ON customer_care_conversations(user_id);
CREATE INDEX idx_conversations_status ON customer_care_conversations(status);
CREATE INDEX idx_messages_conversation ON customer_care_messages(conversation_id);
CREATE INDEX idx_messages_sender ON customer_care_messages(sender_id);