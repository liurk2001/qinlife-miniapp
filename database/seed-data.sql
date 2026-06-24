INSERT INTO content_sources (name, source_type, description, status, sort_order)
VALUES
('冷月哲思录', 'wechat_mp', '男主人哲思、诗文、旅行与思想记录。', 'active', 1),
('大理和合琴馆', 'wechat_mp', '女主人古琴教学、琴论、课程与雅集内容。', 'active', 2);

INSERT INTO hosts (host_type, name, title, tags, intro, detail, status, sort_order)
VALUES
('male', '男主人', '哲学家 · 诗人 · 旅行者', JSON_ARRAY('哲学家','诗人','旅行者','路线规划'), '游历世界50+国家，定居中国后颐，用文字记录思考与行走。', '男主人详情待补充。', 'published', 1),
('female', '女主人', '古琴家 · 诗人 · 教育者', JSON_ARRAY('古琴家','诗人','教育者','古琴课程'), '抚琴三千帧，以琴修身，以诗抒怀，以爱育人。', '女主人详情待补充。', 'published', 2);

INSERT INTO courses (title, course_type, level, price, deposit_price, summary, signup_count, status, sort_order)
VALUES
('古琴体验课', 'experience', NULL, 380.00, 0.00, '零基础入门，感受古琴之美。', 12, 'published', 1),
('古琴考级培训 1-3级', 'exam', '1-3', 1280.00, 500.00, '中国音乐学院社会艺术水平考级基础阶段。', 56, 'published', 2),
('古琴考级培训 4-6级', 'exam', '4-6', 1980.00, 800.00, '中国音乐学院社会艺术水平考级进阶阶段。', 38, 'published', 3),
('古琴考级培训 7-10级', 'exam', '7-10', 2680.00, 1000.00, '中国音乐学院社会艺术水平考级高级阶段。', 26, 'published', 4),
('中国音乐学院教师资格初级培训', 'teacher_training', 'junior', 3980.00, 1000.00, '古琴教师能力与考前辅导。', 32, 'published', 5);

INSERT INTO stay_properties (name, property_type, area_text, summary, start_price, status, sort_order)
VALUES
('高端文人侘寂风民宿', 'wabi_sabi_house', '350平 · 5间客房', '万册书墙、全实木家具、古琴与书画空间。', 1660.00, 'published', 1),
('田园风小院', 'garden_courtyard', '90平', '草坪花鸟、小木屋、池塘与四时花木。', 880.00, 'published', 2);

INSERT INTO rooms (property_id, name, area_text, bed_type, max_guests, breakfast_included, price, deposit_price, summary, status, sort_order)
VALUES
(1, '听松居 · 大床房', '35㎡', '大床', 2, 1, 1680.00, 504.00, '融侘寂风设计，全实木家具，配有古琴、山水画与书法作品。', 'published', 1),
(2, '田园小院整院', '90㎡', '整院', 4, 0, 880.00, 300.00, '草木花鸟与小木屋，适合小住、读书、抚琴。', 'published', 2);

INSERT INTO travel_routes (title, route_type, region, days, price_type, price, deposit_price, summary, signup_count, status, sort_order)
VALUES
('西藏古琴游学 · 10日', 'guqin_study', '西藏', 10, 'from_price', 9800.00, 1000.00, '古琴隐泉，朝圣之旅，心灵探索。', 23, 'published', 1),
('川西秘境古琴游学 · 8日', 'guqin_study', '四川', 8, 'from_price', 7800.00, 1000.00, '古琴隐泉，山水人文，深度体验。', 18, 'published', 2),
('甘南古琴游学 · 7日', 'guqin_study', '甘肃', 7, 'from_price', 6800.00, 1000.00, '寺院祈福，草原湖泊，人文之旅。', 12, 'published', 3);
