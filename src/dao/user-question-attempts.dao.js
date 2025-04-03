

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
    
//     CONSTRAINT fk_attempt_created_by FOREIGN KEY (created_by) REFERENCES users(user_id), 
//     CONSTRAINT fk_attempt_user FOREIGN KEY (user_id) REFERENCES users(user_id),
//     CONSTRAINT fk_attempt_question FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE, 
//     CONSTRAINT fk_attempt_selected_option FOREIGN KEY (selected_option_id) REFERENCES question_options(option_id)
// );