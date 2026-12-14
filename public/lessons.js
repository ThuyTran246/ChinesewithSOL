// Dữ liệu 10 bài khoá (Level 1, Phần 3)
const LESSONS=[
{id:1,zh:'你好',vi:'Chào hỏi',w:[
'你|nǐ|bạn, anh, chị (người đang nói chuyện)','好|hǎo|tốt, khoẻ, hay','您|nín|ông, bà, ngài (kính trọng)','们|men|các… (số nhiều, sau người)','你好|nǐ hǎo|xin chào','老师|lǎo shī|thầy giáo, cô giáo','学生|xué sheng|học sinh, sinh viên','谢谢|xiè xie|cảm ơn','不客气|bú kè qi|không có gì, đừng khách sáo','再见|zài jiàn|tạm biệt, hẹn gặp lại','我|wǒ|tôi, mình, em, con','是|shì|là','爷爷|yé ye|ông nội','奶奶|nǎi nai|bà nội','爸爸|bà ba|bố, ba','妈妈|mā ma|mẹ, má','哥哥|gē ge|anh trai','姐姐|jiě jie|chị gái','弟弟|dì di|em trai','妹妹|mèi mei|em gái','的|de|của'],
s:[
['你好！','Nǐ hǎo!','Xin chào!'],['您好！','Nín hǎo!','Cháu chào ông/bà ạ!'],['老师好！','Lǎo shī hǎo!','Em chào cô ạ!'],['你们好！','Nǐ men hǎo!','Chào các em!'],
['我是大明。','Wǒ shì Dà Míng.','Mình là Đại Minh.','我 是 大明'],['谢谢！','Xiè xie!','Cảm ơn!'],['不客气！','Bú kè qi!','Không có gì!'],['再见！','Zài jiàn!','Tạm biệt!'],
['我是小美妈妈。','Wǒ shì Xiǎo Měi mā ma.','Tôi là mẹ Tiểu Mỹ.','我 是 小美 妈妈'],['我是学生。','Wǒ shì xué sheng.','Tôi là học sinh.','我 是 学生'],['我不是老师。','Wǒ bú shì lǎo shī.','Tôi không phải là giáo viên.','我 不是 老师'],['爷爷，您好！','Yé ye, nín hǎo!','Cháu chào ông ạ!']]},
{id:2,zh:'你叫什么名字？',vi:'Hỏi tên, làm quen',w:[
'叫|jiào|gọi, tên là','什么|shén me|gì, cái gì','名字|míng zi|tên','认识|rèn shi|quen, biết (một người)','很|hěn|rất','高兴|gāo xìng|vui, vui vẻ','也|yě|cũng','她|tā|cô ấy, chị ấy (nữ)','他|tā|anh ấy, ông ấy (nam)','不|bù|không (phủ định)','吗|ma|không? à? (cuối câu hỏi)','对不起|duì bu qǐ|xin lỗi','没关系|méi guān xi|không sao đâu','姓|xìng|họ; mang họ…','朋友|péng you|bạn, bạn bè','没事|méi shì|không sao (văn nói)'],
s:[
['你叫什么名字？','Nǐ jiào shén me míng zi?','Bạn tên là gì?','你 叫 什么 名字'],['我叫李文。','Wǒ jiào Lǐ Wén.','Tôi tên là Lý Văn.','我 叫 李文'],['很高兴认识你！','Hěn gāo xìng rèn shi nǐ!','Rất vui được làm quen với bạn!','很 高兴 认识 你'],
['我也很高兴。','Wǒ yě hěn gāo xìng.','Tôi cũng rất vui.','我 也 很 高兴'],['她叫月月。','Tā jiào Yuè Yue.','Bạn ấy tên là Nguyệt Nguyệt.','她 叫 月月'],['我不是安妮。','Wǒ bú shì Ān Nī.','Tôi không phải là Annie.','我 不是 安妮'],
['对不起！','Duì bu qǐ!','Xin lỗi!'],['没关系！','Méi guān xi!','Không sao đâu!'],['你认识她吗？','Nǐ rèn shi tā ma?','Bạn có quen cô ấy không?','你 认识 她 吗'],['我姓陈。','Wǒ xìng Chén.','Tôi họ Trần.','我 姓 陈']]},
{id:3,zh:'我是越南人',vi:'Số đếm, hỏi ai, quốc tịch',w:[
'谁|shéi|ai','中文|Zhōng wén|tiếng Trung','中国|Zhōng guó|Trung Quốc','人|rén|người','哪|nǎ|nào','国|guó|nước, quốc gia','越南|Yuè nán|Việt Nam','呢|ne|còn… thì sao? (hỏi lại)','电话|diàn huà|điện thoại','号码|hào mǎ|số (số hiệu)','多少|duō shao|bao nhiêu','都|dōu|đều','我们|wǒ men|chúng tôi','他们|tā men|họ','日本|Rì běn|Nhật Bản','韩国|Hán guó|Hàn Quốc','美国|Měi guó|Mỹ','零|líng|số 0','一|yī|số 1','二|èr|số 2','三|sān|số 3','四|sì|số 4','五|wǔ|số 5','六|liù|số 6','七|qī|số 7','八|bā|số 8','九|jiǔ|số 9','十|shí|số 10'],
s:[
['她是谁？','Tā shì shéi?','Cô ấy là ai?','她 是 谁'],['她是我的中文老师。','Tā shì wǒ de Zhōng wén lǎo shī.','Cô ấy là cô giáo tiếng Trung của tôi.','她 是 我的 中文 老师'],['他是中国人。','Tā shì Zhōng guó rén.','Ông ấy là người Trung Quốc.','他 是 中国人'],
['你是哪国人？','Nǐ shì nǎ guó rén?','Bạn là người nước nào?','你 是 哪 国 人'],['我是越南人，你呢？','Wǒ shì Yuè nán rén, nǐ ne?','Tôi là người Việt Nam, còn bạn?'],
['你的电话号码是多少？','Nǐ de diàn huà hào mǎ shì duō shao?','Số điện thoại của bạn là bao nhiêu?','你的 电话 号码 是 多少'],['我们都是越南人。','Wǒ men dōu shì Yuè nán rén.','Chúng tôi đều là người Việt Nam.','我们 都 是 越南人']]},
{id:4,zh:'复习',vi:'Ôn tập Bài 1 – 3',review:[1,2,3]},
{id:5,zh:'我想去超市买水果',vi:'Đi đâu, đi đâu làm gì',w:[
'去|qù|đi (đến)','哪儿|nǎr|ở đâu, chỗ nào','超市|chāo shì|siêu thị','学校|xué xiào|trường học','回|huí|về, trở về','家|jiā|nhà, gia đình','想|xiǎng|muốn; nhớ, nghĩ','明天|míng tiān|ngày mai','北京|Běi jīng|Bắc Kinh','买|mǎi|mua','水果|shuǐ guǒ|hoa quả, trái cây','商场|shāng chǎng|trung tâm thương mại','做|zuò|làm','衣服|yī fu|quần áo','旅游|lǚ yóu|du lịch','医院|yī yuàn|bệnh viện','酒店|jiǔ diàn|khách sạn','机场|jī chǎng|sân bay','上海|Shàng hǎi|Thượng Hải','今天|jīn tiān|hôm nay','后天|hòu tiān|ngày kia','上午|shàng wǔ|buổi sáng','下午|xià wǔ|buổi chiều','晚上|wǎn shang|buổi tối','牛奶|niú nǎi|sữa','休息|xiū xi|nghỉ ngơi','坐地铁|zuò dì tiě|đi tàu điện ngầm','坐飞机|zuò fēi jī|đi máy bay','打车|dǎ chē|gọi xe, bắt taxi','走路|zǒu lù|đi bộ'],
s:[
['你去哪儿？','Nǐ qù nǎr?','Bạn đi đâu đấy?','你 去 哪儿'],['我去超市。','Wǒ qù chāo shì.','Tôi đi siêu thị.','我 去 超市'],['不，我回家。','Bù, wǒ huí jiā.','Không, tôi về nhà.'],
['我明天想去北京。','Wǒ míng tiān xiǎng qù Běi jīng.','Ngày mai tôi muốn đi Bắc Kinh.','我 明天 想 去 北京','明天我想去北京'],['我去超市买水果。','Wǒ qù chāo shì mǎi shuǐ guǒ.','Tôi đi siêu thị mua hoa quả.','我 去 超市 买 水果'],
['你去商场做什么？','Nǐ qù shāng chǎng zuò shén me?','Bạn đi trung tâm thương mại làm gì?','你 去 商场 做 什么'],['我们去北京旅游。','Wǒ men qù Běi jīng lǚ yóu.','Chúng tôi đi Bắc Kinh du lịch.','我们 去 北京 旅游'],['我坐地铁去学校。','Wǒ zuò dì tiě qù xué xiào.','Tôi đi tàu điện ngầm đến trường.','我 坐 地铁 去 学校']]},
{id:6,zh:'这个多少钱？',vi:'Hỏi giá, mặc cả, trả tiền',w:[
'老板|lǎo bǎn|ông chủ, bà chủ (người bán)','苹果|píng guǒ|quả táo','怎么|zěn me|thế nào, làm sao','卖|mài|bán','块|kuài|tệ, đồng (khi nói giá)','斤|jīn|cân Trung Quốc (500 g)','这个|zhè ge|cái này','多少钱|duō shao qián|bao nhiêu tiền','要|yào|muốn, lấy (khi mua)','两|liǎng|hai (khi có đơn vị)','一共|yí gòng|tổng cộng','件|jiàn|cái, chiếc (cho quần áo)','百|bǎi|trăm','太…了|tài … le|quá… (cảm thán)|太贵了','贵|guì|đắt','便宜|pián yi|rẻ','一点儿|yì diǎnr|một chút, một ít','吧|ba|nhé, đi (đề nghị)','可以|kě yǐ|có thể, được','用|yòng|dùng','微信|Wēi xìn|WeChat','香蕉|xiāng jiāo|quả chuối','西瓜|xī guā|dưa hấu','千|qiān|nghìn','万|wàn|vạn (10.000)','现金|xiàn jīn|tiền mặt','打折|dǎ zhé|giảm giá, sale'],
s:[
['苹果怎么卖？','Píng guǒ zěn me mài?','Táo bán thế nào?','苹果 怎么 卖'],['八块一斤。','Bā kuài yì jīn.','Tám tệ một cân.'],['这个多少钱？','Zhè ge duō shao qián?','Cái này bao nhiêu tiền?','这个 多少 钱'],
['我要两斤苹果。','Wǒ yào liǎng jīn píng guǒ.','Tôi lấy hai cân táo.','我 要 两斤 苹果'],['一共十六块。','Yí gòng shí liù kuài.','Tổng cộng mười sáu tệ.'],['这件衣服多少钱？','Zhè jiàn yī fu duō shao qián?','Cái áo này bao nhiêu tiền?','这件 衣服 多少 钱'],
['太贵了！','Tài guì le!','Đắt quá!'],['便宜一点儿吧。','Pián yi yì diǎnr ba.','Rẻ một chút đi.','便宜 一点儿 吧'],['可以用微信吗？','Kě yǐ yòng Wēi xìn ma?','Trả bằng WeChat được không?','可以 用 微信 吗']]},
{id:7,zh:'你做什么工作？',vi:'Gia đình, tuổi, công việc',w:[
'有|yǒu|có','几|jǐ|mấy','口|kǒu|miệng; đếm người trong nhà','老公|lǎo gōng|chồng (thân mật)','老婆|lǎo po|vợ (thân mật)','孩子|hái zi|con, đứa trẻ','和|hé|và','忙|máng|bận','班|bān|lớp','儿子|ér zi|con trai','女儿|nǚ ér|con gái','岁|suì|tuổi','没有|méi yǒu|không có','今年|jīn nián|năm nay','多大|duō dà|bao nhiêu tuổi (người trẻ)','年纪|nián jì|tuổi tác','工作|gōng zuò|công việc; làm việc','医生|yī shēng|bác sĩ','在|zài|ở, tại','外公|wài gōng|ông ngoại','外婆|wài pó|bà ngoại','公司|gōng sī|công ty','护士|hù shi|y tá','小学|xiǎo xué|tiểu học'],
s:[
['你家有几口人？','Nǐ jiā yǒu jǐ kǒu rén?','Nhà bạn có mấy người?','你家 有 几 口 人'],['我家有五口人。','Wǒ jiā yǒu wǔ kǒu rén.','Nhà tôi có năm người.','我家 有 五 口 人'],['她很忙。','Tā hěn máng.','Cô ấy rất bận.','她 很 忙'],
['你们班有多少个学生？','Nǐ men bān yǒu duō shao ge xué sheng?','Lớp các bạn có bao nhiêu học viên?','你们班 有 多少个 学生'],['你儿子几岁？','Nǐ ér zi jǐ suì?','Con trai bạn mấy tuổi?','你 儿子 几 岁'],
['我今年三十八岁。','Wǒ jīn nián sān shí bā suì.','Năm nay tôi ba mươi tám tuổi.','我 今年 三十八 岁','今年我三十八岁'],['你爸爸做什么工作？','Nǐ bà ba zuò shén me gōng zuò?','Bố bạn làm nghề gì?','你 爸爸 做 什么 工作'],['我爸爸在医院工作。','Wǒ bà ba zài yī yuàn gōng zuò.','Bố tôi làm việc ở bệnh viện.','我 爸爸 在 医院 工作']]},
{id:8,zh:'你的爱好是什么？',vi:'Sở thích',w:[
'爱好|ài hào|sở thích','喜欢|xǐ huan|thích','看|kàn|xem, nhìn, đọc','书|shū|sách','听|tīng|nghe','音乐|yīn yuè|âm nhạc','运动|yùn dòng|thể thao, vận động','常常|cháng cháng|thường, hay','跑步|pǎo bù|chạy bộ','唱歌|chàng gē|hát','不太|bú tài|không … lắm','踢|tī|đá','足球|zú qiú|bóng đá','玩儿|wánr|chơi','游戏|yóu xì|trò chơi, game','画画儿|huà huàr|vẽ tranh','跳舞|tiào wǔ|nhảy múa','周末|zhōu mò|cuối tuần','一起|yì qǐ|cùng nhau','公园|gōng yuán|công viên','游泳|yóu yǒng|bơi','看电影|kàn diàn yǐng|xem phim','做饭|zuò fàn|nấu ăn','喝咖啡|hē kā fēi|uống cà phê'],
s:[
['你的爱好是什么？','Nǐ de ài hào shì shén me?','Sở thích của bạn là gì?','你的 爱好 是 什么'],['我喜欢看书，也喜欢听音乐。','Wǒ xǐ huan kàn shū, yě xǐ huan tīng yīn yuè.','Tôi thích đọc sách, cũng thích nghe nhạc.'],['你喜欢运动吗？','Nǐ xǐ huan yùn dòng ma?','Bạn có thích thể thao không?','你 喜欢 运动 吗'],
['我常常跑步。','Wǒ cháng cháng pǎo bù.','Tôi thường chạy bộ.','我 常常 跑步'],['我不太喜欢运动。','Wǒ bú tài xǐ huan yùn dòng.','Tôi không thích thể thao lắm.','我 不太 喜欢 运动'],['他喜欢踢足球。','Tā xǐ huan tī zú qiú.','Cháu thích đá bóng.','他 喜欢 踢 足球'],
['周末你们常常做什么？','Zhōu mò nǐ men cháng cháng zuò shén me?','Cuối tuần nhà bạn thường làm gì?','周末 你们 常常 做 什么','你们周末常常做什么'],['我们常常一起去公园。','Wǒ men cháng cháng yì qǐ qù gōng yuán.','Chúng tôi thường cùng nhau đi công viên.','我们 常常 一起 去 公园']]}
];
if (typeof module !== "undefined") module.exports = LESSONS;
