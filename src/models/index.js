// use revision_point;

// DROP TABLE IF EXISTS users;

// CREATE TABLE users (
//     user_id VARCHAR(255) PRIMARY KEY,  -- ✅ Optimized: Store UUID as VARCHAR(255)
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     first_name VARCHAR(50) NOT NULL,
//     last_name VARCHAR(50) NOT NULL,
//     user_name VARCHAR(50) UNIQUE NOT NULL,
//     email VARCHAR(100) UNIQUE NOT NULL,
//     password_hash VARCHAR(255) NOT NULL,
//     user_type ENUM('student', 'admin') NOT NULL DEFAULT 'student',
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',  
//     whatsapp_number VARCHAR(20) UNIQUE,

//     CONSTRAINT uq_user_name UNIQUE (user_name),  -- ✅ Unique constraint for usernames
//     CONSTRAINT uq_user_email UNIQUE (email),  -- ✅ Unique constraint for emails
//     CONSTRAINT fk_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );


// DROP TABLE IF EXISTS education_boards;

// CREATE TABLE education_boards (
//     education_board_id VARCHAR(255) PRIMARY KEY,  -- ✅ Removed DEFAULT UUID()
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     board_name VARCHAR(50) NOT NULL,
//     board_description TEXT NULL,  
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',  

//     CONSTRAINT uq_board_name UNIQUE (board_name),  

//     -- ✅ Changed foreign key names to avoid conflicts
//     CONSTRAINT fk_board_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_board_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)  
// );

// DROP TABLE IF EXISTS subjects;

// CREATE TABLE subjects (
//     subject_id VARCHAR(255) PRIMARY KEY,  -- ✅ Assuming `DEFAULT UUID()` works
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     subject_name VARCHAR(50) NOT NULL,
//     subject_description TEXT NULL, 
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT uq_subject_name UNIQUE (subject_name), 
//     CONSTRAINT fk_subject_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_subject_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

// DROP TABLE IF EXISTS academic_papers;

// CREATE TABLE academic_papers (
//     paper_id VARCHAR(255) PRIMARY KEY,  -- ✅ Removed DEFAULT UUID()
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NULL,
//     updated_by VARCHAR(255) NULL,

//     paper_title VARCHAR(50) NOT NULL,  -- ✅ Renamed for clarity
//     paper_description TEXT NULL, 
//     board_id VARCHAR(255) NOT NULL,
//     subject_id VARCHAR(255) NOT NULL,
//     paper_year INT NOT NULL,
//     difficulty_level ENUM('easy', 'moderate', 'hard') DEFAULT 'moderate',
//     paper_type ENUM('past_paper', 'mock', 'practice') DEFAULT 'past_paper',
//     duration INT NOT NULL,  -- ✅ Exam duration (minutes)
//     total_marks INT NOT NULL,
//     paper_image_path VARCHAR(255) NULL,
//     is_premium TINYINT(1) DEFAULT 1,  -- ✅ `1 = premium`, `0 = free`
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

//     CONSTRAINT fk_paper_board FOREIGN KEY (board_id) REFERENCES education_boards(education_board_id),
//     CONSTRAINT fk_paper_subject FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
//     CONSTRAINT fk_paper_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_paper_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id)
// );

// DROP TABLE IF EXISTS questions;

// CREATE TABLE questions (
//     question_id VARCHAR(255) PRIMARY KEY,  
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_text VARCHAR(255) NULL,
//     question_image VARCHAR(255) NULL,
//     question_type ENUM('mcq', 'fill_in_blank') NOT NULL,
//     difficulty_level ENUM('easy', 'moderate', 'hard') NOT NULL DEFAULT 'moderate',
//     time_limit INT NULL,
//     paper_id VARCHAR(255) NOT NULL,
//     topic_ids JSON,

//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',  

//     CONSTRAINT fk_question_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_question_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_question_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id)
// );

// DROP TABLE IF EXISTS question_options;

// CREATE TABLE question_options (
//     option_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL,  -- ✅ Foreign key linking to `questions`
//     option_text VARCHAR(255) NULL,
//     option_image VARCHAR(255) NULL,
//     is_correct TINYINT(1) DEFAULT 0,  

//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_option_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_option_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_option_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

// DROP TABLE IF EXISTS fill_in_blank_answers;

// CREATE TABLE fill_in_blank_answers (
//     answer_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL, 
//     answer_text VARCHAR(255) NULL,
//     sequence_number INT NOT NULL,

//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_answer_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_answer_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_answer_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

// DROP TABLE IF EXISTS question_solutions;

// CREATE TABLE question_solutions (
//     solution_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL, 
//     solution_image VARCHAR(255) NOT NULL,

//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_solution_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_solution_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_solution_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

// DROP TABLE IF EXISTS user_question_attempts;

// CREATE TABLE user_question_attempts (
//     attempt_id VARCHAR(255) PRIMARY KEY, 
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 

//     created_by VARCHAR(255) NOT NULL,

//     user_id VARCHAR(255) NOT NULL,
//     question_id VARCHAR(255) NOT NULL, 
//     selected_option_id VARCHAR(255) NULL,
//     attempt_status ENUM('correct', 'incorrect') NOT NULL,
//     fill_in_blank_answer VARCHAR(255) NULL,
//     group_id VARCHAR(255) NOT NULL, 
    
//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_attempt_created_by FOREIGN KEY (created_by) REFERENCES users(user_id), 
//     CONSTRAINT fk_attempt_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_attempt_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE, 
//     CONSTRAINT fk_attempt_selected_option FOREIGN KEY (selected_option_id) REFERENCES question_options(option_id)
// );

// DROP TABLE IF EXISTS question_hints;

// CREATE TABLE question_hints (
//     hint_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL,
//     hint_text VARCHAR(255) NOT NULL,
    
//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_hint_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_hint_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_hint_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

// DROP TABLE IF EXISTS question_equations;

// CREATE TABLE question_equations (
//     equation_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     question_id VARCHAR(255) NOT NULL,
//     equation_image VARCHAR(255) NOT NULL,
    
//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_equation_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_equation_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),  
//     CONSTRAINT fk_equation_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );

// DROP TABLE IF EXISTS question_topics;

// CREATE TABLE question_topics (
//     topic_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP, 
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,  

//     created_by VARCHAR(255) NOT NULL,
//     updated_by VARCHAR(255) NULL,

//     topic_name VARCHAR(255) NOT NULL,
//     topic_description VARCHAR(255) NOT NULL,
//     parent_topic_id VARCHAR(255) NULL,  -- ✅ Now correctly stores UUID references
//     status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    
//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_topic_created_by FOREIGN KEY (created_by) REFERENCES users(user_id),
//     CONSTRAINT fk_topic_updated_by FOREIGN KEY (updated_by) REFERENCES users(user_id),
//     CONSTRAINT fk_topic_parent FOREIGN KEY (parent_topic_id) REFERENCES question_topics(topic_id)
// );

// DROP TABLE IF EXISTS user_bookmark_paper;

// CREATE TABLE user_bookmark_paper (
//     bookmark_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NOT NULL,
//     paper_id VARCHAR(255) NOT NULL,
    
//     CONSTRAINT fk_bookmark_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
//     CONSTRAINT fk_bookmark_paper FOREIGN KEY (paper_id) REFERENCES academic_papers(paper_id) ON DELETE CASCADE
// );

// DROP TABLE IF EXISTS user_bookmark_question;

// CREATE TABLE user_bookmark_question (
//     bookmark_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NOT NULL,
//     question_id VARCHAR(255) NOT NULL,
    
//     -- ✅ Fixed foreign key names & references
//     CONSTRAINT fk_bookmark_question_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
//     CONSTRAINT fk_bookmark_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
// );



// CREATE TABLE revision_coins (
//     coin_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NULL,
//     coins INT NOT NULL DEFAULT 0, 

//     CONSTRAINT fk_coin_user FOREIGN KEY (user_id) REFERENCES users(user_id)
// );



// CREATE TABLE revision_coin_transactions (
//     transaction_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NULL,
//     coins INT NOT NULL DEFAULT 0,
//     transaction_type enum('earn', 'spend') NOT NULL,
//     source enum('game','purchase','redeem','bonus') NOT NULL,
//     paper_group_id VARCHAR(255) NULL,

//     CONSTRAINT fk_coin_transaction_paper_group FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     CONSTRAINT fk_coin_transaction_user FOREIGN KEY (user_id) REFERENCES users(user_id)
// );


// INFO: only store success full transaction papers 
// CREATE TABLE paper_purchase_history (
//     paper_purchase_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     user_id VARCHAR(255) NULL,
//     purchase_method enum('money', 'coin') NULL,
//     amount VARCHAR(255) NULL,
//     coins_spent INT NULL,
//     paper_group_id VARCHAR(255) NULL,

//     CONSTRAINT fk_paper_purchase_paper_group FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     CONSTRAINT fk_paper_purchase_coin_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CHECK (
//         (purchase_method='money' AND amount IS NOT NULL AND coins_spent IS NULL)
//         OR
//         (purchase_method='coin'  AND coins_spent   IS NOT NULL AND amount IS NULL)
//     )
// );


// CREATE TABLE user_paper_group_access (
//     paper_group_access_id VARCHAR(255) PRIMARY KEY,
//     user_id VARCHAR(255) NOT NULL,
//     paper_group_id VARCHAR(255) NOT NULL,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     CONSTRAINT fk_upga_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_upga_pg FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     UNIQUE(user_id, paper_group_id)
// );


// INFO store all possible payment status 
// CREATE TABLE payment_gateway_response (
//     payment_response_id VARCHAR(255) PRIMARY KEY,
//     user_id VARCHAR(255),
//     paper_group_id VARCHAR(255),
//     gateway_name VARCHAR(255),
//     status ENUM('pending', 'success', 'failed', 'refunded', 'cancelled') NOT NULL,
//     response_json JSON,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     CONSTRAINT fk_response_pg FOREIGN KEY (paper_group_id) REFERENCES paper_groups(paper_group_id),
//     CONSTRAINT fk_payment_response_user FOREIGN KEY (user_id) REFERENCES users(user_id)
// );



// SHARING RELATED
// Runnable version: migrations/2026-08-02-share-links.sql

// CREATE TABLE share_links (
//     share_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
//     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

//     share_token VARCHAR(64) NOT NULL,   -- public slug in /s/<share_token>
//     resource_type ENUM('paper','question','paper_group','paper_category','attempt') NOT NULL,
//     resource_id VARCHAR(255) NOT NULL,
//     shared_by VARCHAR(255) NULL,
//     status ENUM('active','revoked') NOT NULL DEFAULT 'active',
//     expires_at DATETIME NULL,           -- NULL = never expires
//     max_views INT NULL,                 -- NULL = unlimited
//     view_count INT NOT NULL DEFAULT 0,
//     unique_view_count INT NOT NULL DEFAULT 0,
//     last_viewed_at DATETIME NULL,
//     title VARCHAR(255) NULL,

//     CONSTRAINT uq_share_token UNIQUE (share_token),
//     CONSTRAINT fk_share_link_shared_by FOREIGN KEY (shared_by) REFERENCES users(user_id)
// );

// CREATE TABLE share_link_visits (
//     visit_id VARCHAR(255) PRIMARY KEY,
//     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

//     share_id VARCHAR(255) NOT NULL,
//     visitor_user_id VARCHAR(255) NULL,       -- set when the viewer was signed in
//     visitor_fingerprint VARCHAR(64) NULL,    -- sha256(ip + ua + token), never a raw IP
//     referrer VARCHAR(512) NULL,
//     event_type ENUM('view','signup','purchase') NOT NULL DEFAULT 'view',

//     CONSTRAINT fk_share_visit_share FOREIGN KEY (share_id) REFERENCES share_links(share_id) ON DELETE CASCADE,
//     CONSTRAINT fk_share_visit_user FOREIGN KEY (visitor_user_id) REFERENCES users(user_id)
// );


// COURSE ENROLLMENT RELATED

// CREATE TABLE enrollments (
//     enrollment_id    UUID PRIMARY KEY DEFAULT UUID(),
//     user_id          UUID REFERENCES users(user_id),
//     course_id        VARCHAR(100) NOT NULL,  -- from your JSON (e.g. "year5-sunday-2025")
//     course_title     VARCHAR(255),           -- optional (duplicate from JSON for reporting)
//     paid_amount      INT NOT NULL,           -- in cents/paisa
//     currency         VARCHAR(10) DEFAULT 'GBP',
//     zoom_link        TEXT,                   -- optional: add if dynamic
//     enrolled_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     status           VARCHAR(20) DEFAULT 'success', -- success | failed | refunded
//     payment_method   VARCHAR(50),            -- stripe/razorpay/paypal/etc
//     transaction_id   VARCHAR(255),           -- from payment gateway
//     notes            TEXT
//   );
  
// CREATE TABLE payments (
//     payment_id       UUID PRIMARY KEY DEFAULT UUID(),
//     enrollment_id    UUID REFERENCES enrollments(enrollment_id),
//     amount           INT NOT NULL,
//     currency         VARCHAR(10) DEFAULT 'GBP',
//     payment_method   VARCHAR(50),
//     status           VARCHAR(20),  -- success | failed | refunded
//     transaction_id   VARCHAR(255),
//     paid_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
//     raw_response     JSONB           -- store Stripe/Razorpay raw response (optional)
//   );
  