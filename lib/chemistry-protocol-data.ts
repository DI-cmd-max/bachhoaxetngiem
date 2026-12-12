export const chemistryProtocolSources=[
 {id:'mindray',title:'Mindray · BA-88A: chế độ đo và flowcell/cuvette',url:'https://www.mindray.com/in/products/laboratory-diagnostics/chemistry/small-test-volume/ba-88a/'},
 {id:'human',title:'HUMAN · HumaLyzer 4000 Special Applications, Rev. 008',url:'https://assets.human.de/assets/public/01_CoreLab_DX/Clinical_Chemistry/HumaLyzer_Photometers/HumaLyzer_4000/ServiceSoftwareSettings/HumaLyzer_4000_Special_Applications.pdf'},
 {id:'au',title:'Beckman Coulter · AU680: quang học, thể tích và tài liệu đào tạo',url:'https://media.beckmancoulter.com/products/chemistry/au680'},
 {id:'glucose',title:'DiaSys · Glucose GOD FS, ví dụ IFU April 2024/1',url:'https://www.diasys-diagnostics.com/misc/download/?_=1713944282&cHash=732672cafcf8d0be329c4884776b1395&tx_vierwddiasysproducts_download%5Bfile%5D=downloads%2FPackage+inserts+reagents+general%2FGlucose%2FGlucose+GOD%2F10+min.+Version%2FPI-e-GLUC_GOD_10-1.pdf&tx_vierwddiasysproducts_download%5Bmsds%5D='},
 {id:'creatinine',title:'DiaSys · Creatinine FS: nguyên lý Jaffé theo khoảng thời gian',url:'https://www.diasys-diagnostics.com/misc/download/?_=1644572627&cHash=e377bbaf71fa209efbb7d437b684ecb7&tx_vierwddiasysproducts_download%5Bfile%5D=downloads%2FPackage+inserts+reagents+general%2FCreatinine%2FCrea+Jaffe%2FPI-e-CREA_JAFFE-2.pdf&tx_vierwddiasysproducts_download%5Bmsds%5D='},
 {id:'ifu',title:'DiaSys · Tra IFU, application và giá trị theo lô',url:'https://www.diasys-diagnostics.com/product-search/'},
 {id:'who',title:'WHO · Laboratory Quality Management System Handbook',url:'https://www.who.int/publications/i/item/9789241548274'}
];

export const protocolSteps=[
 ['Chốt đúng tài liệu','Ghi tên xét nghiệm, mã thuốc thử, model máy, phiên bản IFU/application, loại mẫu và đơn vị. Application cho đúng máy có thể khác sơ đồ thao tác tay.'],
 ['Nhận diện phương pháp & cách đo','Tách nguyên lý hoá học (GOD-PAP, hexokinase, Jaffé…) khỏi chế độ Endpoint, Fixed-time, Kinetic hoặc Absorbance; kiểm tra chiều tăng/giảm tín hiệu.'],
 ['Đối chiếu từng trường','Điền bước sóng, thể tích, nhiệt độ, mốc thời gian, blank và hiệu chuẩn theo application. Với hệ nạp assay tự động, đối chiếu profile hãng và các mục được phép cấu hình.'],
 ['Kiểm tra thể tích & đồng hồ','Phân biệt mẫu, R1/R2, tổng phản ứng và lượng hút flowcell. Xác định mốc bắt đầu tính thời gian; điểm đọc của máy không mặc nhiên là số giây.'],
 ['Blank → hiệu chuẩn → QC','Thực hiện theo trình tự hãng. Kiểm tra tiêu chí hiệu chuẩn, đường phản ứng và các mức QC theo kế hoạch đơn vị; xử lý sai lệch trước khi dùng kết quả.'],
 ['Xác nhận & lưu phiên bản','Khi triển khai hoặc thay đổi phương pháp, đánh giá hiệu năng phù hợp: độ chụm, chệch/so sánh, khoảng đo và pha loãng. Lưu bản cũ, bản mới, bằng chứng và người phê duyệt.']
];

export const chemistryReadModes=[
 {id:'endpoint',label:'Endpoint',vi:'Điểm cuối',signal:'Độ hấp thụ tại thời điểm quy định',description:'Đọc tín hiệu khi phản ứng đã tới giai đoạn thích hợp theo IFU; quy đổi bằng đường chuẩn hoặc cách tính được chỉ định.',example:'Ví dụ: Glucose GOD FS trong application respons®910.',note:'Một phép đo endpoint vẫn có thể dùng hai mốc đọc để hiệu chỉnh nền. Số điểm đọc phản ứng khác số mức hiệu chuẩn.',source:'glucose'},
 {id:'fixed',label:'Fixed-time',vi:'Hai mốc thời gian',signal:'ΔA = A₂ − A₁ trong khoảng xác định',description:'Lấy chênh lệch tín hiệu giữa hai mốc đã quy định; giữ đúng khoảng thời gian và mốc bắt đầu phản ứng.',example:'Ví dụ nguyên lý: creatinin Jaffé dùng thay đổi độ hấp thụ ở các thời điểm quy định.',note:'Đối chiếu cách máy gọi chế độ: có hãng dùng tên kinetic/fixed-point. Không tự đổi ΔA thành ΔA/phút khi công thức không yêu cầu.',source:'creatinine'},
 {id:'kinetic',label:'Kinetic / Rate',vi:'Động học',signal:'Tốc độ thay đổi tín hiệu · ΔA/phút',description:'Theo dõi nhiều lần đọc để ước lượng tốc độ trong đoạn phản ứng phù hợp. Tín hiệu có thể tăng hoặc giảm tuỳ xét nghiệm.',example:'Ví dụ: ứng dụng GOT/GPT của HUMAN dùng Kinetic với Factor.',note:'Hình minh hoạ chọn chiều giảm. Cần kiểm tra lag time, đoạn tuyến tính và quy ước dấu của đúng chương trình; không tự lấy trị tuyệt đối.',source:'human'},
 {id:'absorbance',label:'Absorbance',vi:'Đọc độ hấp thụ',signal:'A · OD / Abs',description:'Máy cung cấp độ hấp thụ ở bước sóng đã chọn. Kết quả A cần cách tính và hiệu chuẩn thích hợp mới trở thành nồng độ hoặc hoạt độ.',example:'Ví dụ: BA-88A hỗ trợ chế độ Absorbance bên cạnh các kiểu đo phản ứng.',note:'A = 0,5 không tự có nghĩa là 0,5 mg/dL hoặc 0,5 U/L.',source:'mindray'}
];

export type ProtocolField={id:string;group:string;label:string;meaning:string;semi:string;auto:string;check:string};
export const protocolFields:ProtocolField[]=[
 {id:'method',group:'Phương pháp & quang học',label:'Method / Principle',meaning:'Nguyên lý của thuốc thử: GOD-PAP, hexokinase, Jaffé, IFCC…',semi:'Đọc IFU thuốc thử và xác định cách chuẩn bị phản ứng.',auto:'Chọn đúng assay/application tương ứng mã thuốc thử.',check:'Cùng tên xét nghiệm có thể có phương pháp khác nhau.'},
 {id:'mode',group:'Phương pháp & quang học',label:'Mode / Assay type / Reaction type',meaning:'Cách lấy tín hiệu: Endpoint, Fixed-time, Kinetic hoặc Abs.',semi:'Chọn chế độ khớp trình tự IFU.',auto:'Tên chế độ và thuật toán theo application của máy.',check:'“2-point assay” khác “2-point calibration”.'},
 {id:'wavelength',group:'Phương pháp & quang học',label:'Primary wavelength · λ₁',meaning:'Bước sóng chính để đo hấp thụ, đơn vị nm.',semi:'Chọn bộ lọc phù hợp IFU và khả năng máy.',auto:'Đối chiếu λ chính trên application.',check:'Không tự chọn bước sóng gần nhất nếu hãng chưa cho phép.'},
 {id:'secondary',group:'Phương pháp & quang học',label:'Secondary / Reference wavelength · λ₂',meaning:'Bước sóng phụ trong phép đo hai bước sóng để hiệu chỉnh theo thiết kế.',semi:'Chỉ bật đo hai bước sóng khi hướng dẫn có quy định.',auto:'Đúng λ phụ và thuật toán hiệu chỉnh của hệ.',check:'λ₂ không phải một bước sóng thay thế tuỳ chọn cho λ₁.'},
 {id:'sample-volume',group:'Thể tích & thời gian',label:'Sample volume · Vs / S',meaning:'Thể tích mẫu tham gia phản ứng; thường ghi µL.',semi:'Thể tích pipet vào ống phản ứng theo sơ đồ.',auto:'Thể tích máy hút từ mẫu vào cuvette phản ứng.',check:'Phân biệt mẫu gốc, mẫu đã pha loãng và thể tích chết của ống.'},
 {id:'reagent-volume',group:'Thể tích & thời gian',label:'Reagent volume · R1 / R2 / R3',meaning:'Lượng từng thuốc thử và thứ tự bổ sung.',semi:'Phân biệt working reagent đã pha với R1/R2 riêng.',auto:'Nhập/đối chiếu lượng và thời điểm cấp từng thuốc thử.',check:'Không chuyển nguyên thể tích thao tác tay sang máy tự động.'},
 {id:'aspiration',group:'Thể tích & thời gian',label:'Aspiration / Sip volume',meaning:'Lượng hỗn hợp đã phản ứng được hút vào đường đo flowcell.',semi:'Theo hướng dẫn máy: đủ lấp đường đo, tính cả nhu cầu đường ống.',auto:'Không nhầm với Sample volume của hệ cấp mẫu tự động.',check:'Thể tích hút flowcell khác thể tích bệnh phẩm đưa vào phản ứng.'},
 {id:'reaction-volume',group:'Thể tích & thời gian',label:'Total reaction volume / Minimum volume',meaning:'Tổng thể tích cuối và điều kiện thể tích đo của cuvette.',semi:'Kiểm tra hỗn hợp đủ cho lần hút/đọc theo máy.',auto:'Kiểm tra tổng S + thuốc thử + nước pha nằm trong khả năng hệ.',check:'Thể tích cuối và chiều dài quang học có thể ảnh hưởng hệ số.'},
 {id:'temperature',group:'Thể tích & thời gian',label:'Temperature · °C',meaning:'Nhiệt độ thực hiện/đo phản ứng.',semi:'Đối chiếu cả ủ ngoài và buồng đo.',auto:'Theo application và kiểm soát nhiệt của hệ.',check:'Không dùng hệ số hoặc khoảng tham chiếu của nhiệt độ khác.'},
 {id:'delay',group:'Thể tích & thời gian',label:'Incubation / Delay / Lag time',meaning:'Thời gian ủ hoặc chờ trước đoạn đọc; các khái niệm không luôn đồng nhất.',semi:'Xác định đồng hồ bắt đầu khi trộn, thêm mẫu hay khi hút.',auto:'Đối chiếu sự kiện cấp R1/R2 và mốc đọc.',check:'Cộng nhầm thời gian ủ vào delay có thể làm sai cửa sổ đo.'},
 {id:'read-time',group:'Thể tích & thời gian',label:'Read time / Interval / Measuring points',meaning:'Cửa sổ đọc, khoảng giữa các lần đọc và các điểm máy sử dụng.',semi:'Kiểm tra đơn vị giây/phút và khoảng lấy tín hiệu.',auto:'Điểm chu kỳ phải được ánh xạ theo model và application.',check:'Điểm đọc 30 không mặc nhiên tương đương 30 giây.'},
 {id:'direction',group:'Tín hiệu & hiệu chuẩn',label:'Reaction direction · Increase / Decrease',meaning:'Tín hiệu tăng hay giảm khi phản ứng diễn ra.',semi:'Chọn đúng chiều và kiểm tra đường phản ứng.',auto:'Đối chiếu chiều phản ứng cùng các ngưỡng cờ.',check:'Không sửa dấu factor chỉ để biến kết quả âm thành dương.'},
 {id:'blank',group:'Tín hiệu & hiệu chuẩn',label:'Blank · Water / Reagent / Sample',meaning:'Nền quang học, nền thuốc thử và nền mẫu là các mục khác nhau.',semi:'Làm đúng mẫu trắng và thứ tự đo theo sơ đồ.',auto:'Đối chiếu reagent blank, sample blank hoặc hiệu chỉnh nền của assay.',check:'Không mặc định mọi xét nghiệm đều blank bằng nước.'},
 {id:'calibration',group:'Tín hiệu & hiệu chuẩn',label:'Calibration type / Curve type',meaning:'Cách xây dựng quan hệ tín hiệu–kết quả: một/nhiều mức, tuyến tính hoặc phi tuyến.',semi:'Dùng standard/calibrator hoặc factor theo chỉ định.',auto:'Đúng số mức, mô hình đường cong và tiêu chí chấp nhận.',check:'Đường tuyến tính không tự đồng nghĩa có thể dùng mọi loại chuẩn.'},
 {id:'cal-value',group:'Tín hiệu & hiệu chuẩn',label:'Calibrator concentration / Standard value',meaning:'Giá trị được ấn định cho đúng chất phân tích, lô và hệ áp dụng.',semi:'Nhập nồng độ chuẩn cùng đơn vị kết quả.',auto:'Đối chiếu value sheet/lot khi nạp giá trị chuẩn.',check:'Đổi lô phải kiểm tra lại giá trị; QC không tự thay cho calibrator.'},
 {id:'factor',group:'Tín hiệu & hiệu chuẩn',label:'Factor / K factor',meaning:'Hệ số chuyển tín hiệu phù hợp thành nồng độ hoặc hoạt độ.',semi:'Nhập K do IFU quy định hoặc máy xác lập đúng chế độ chuẩn.',auto:'Có thể do hiệu chuẩn/thuật toán hệ xác lập; không luôn có ô K để nhập.',check:'K phụ thuộc phương pháp, thể tích, quang trình, nhiệt độ và đơn vị; không dùng chung giữa hệ.'},
 {id:'pathlength',group:'Phương pháp & quang học',label:'Optical path / Path length · l',meaning:'Chiều dài quang học của cuvette/flowcell.',semi:'Kiểm tra loại buồng đo và điều kiện của công thức hệ số.',auto:'Hệ có thể dùng hiệu chỉnh quang trình; theo application.',check:'Không mặc định mọi máy có quang trình 1 cm.'},
 {id:'dilution',group:'Kết quả & giới hạn',label:'Dilution factor / Rerun dilution',meaning:'Hệ số pha loãng mẫu trước đo hoặc khi chạy lại.',semi:'Ghi tỷ lệ pha và việc nhân trả kết quả.',auto:'Kiểm tra mẫu đã pha ngoài và hệ số phần mềm đã áp dụng.',check:'Không nhân pha loãng hai lần; K factor khác dilution factor.'},
 {id:'units',group:'Kết quả & giới hạn',label:'Unit / Decimal places',meaning:'Đơn vị kết quả và số chữ số thập phân báo cáo.',semi:'Đơn vị phải khớp nồng độ chuẩn và K.',auto:'Kiểm tra đơn vị trên máy, middleware và LIS.',check:'Chọn nhãn mmol/L không bảo đảm máy đã đổi từ mg/dL.'},
 {id:'limits',group:'Kết quả & giới hạn',label:'Measuring range / Linearity / Abs limits',meaning:'Khoảng đo và giới hạn tín hiệu/đường phản ứng cần đánh giá.',semi:'Ngoài khoảng: xử lý theo IFU và quy trình pha loãng.',auto:'Đối chiếu cờ, rerun và điều kiện chấp nhận của assay.',check:'Giới hạn tuyến tính khác khoảng tham chiếu của người bệnh.'},
 {id:'interference',group:'Kết quả & giới hạn',label:'Interference / Prozone / Carryover',meaning:'Nhiễu mẫu, hiệu ứng nồng độ cao hoặc nhiễm chéo có thể cần quy tắc riêng.',semi:'Đọc giới hạn nhiễu và quy trình rửa giữa phép đo.',auto:'Đối chiếu kiểm tra cờ, pha loãng và special wash được hãng quy định.',check:'Không tắt các cờ hoặc giới hạn chỉ để máy tiếp tục báo số.'}
];

export const protocolPitfalls=[
 ['Cùng xét nghiệm, đổi hãng thuốc thử có giữ protocol cũ?','Cần đối chiếu lại đúng mã thuốc thử và application. Thuốc thử có thể khác nguyên lý, thể tích, thời gian, bước sóng hoặc chuẩn; thay đổi phải được đánh giá và lưu phiên bản.'],
 ['“1-point/2-point” nghĩa là gì?','Đọc đúng nhóm trường. Ở Assay type có thể nói về cách đo; ở Calibration nói về các mức chuẩn. Tên hiển thị không thay thế mô tả trong application.'],
 ['K factor có phải nồng độ chuẩn?','Không. Nồng độ chuẩn là giá trị của calibrator; K là hệ số quy đổi tín hiệu. Một số chế độ máy dùng chuẩn để tính K; các hệ khác dùng đường cong nhiều mức.'],
 ['Khi nào có thể dùng C = A mẫu / A chuẩn × C chuẩn?','Trong mô hình tuyến tính phù hợp, một mức chuẩn và cách xử lý nền đúng theo IFU. Các A trong công thức phải là tín hiệu đã được hiệu chỉnh theo quy trình. Không áp dụng công thức này cho mọi assay.'],
 ['Fixed-time và Kinetic có dùng cùng factor?','Không tự suy ra như vậy. Fixed-time có thể dùng ΔA của cả khoảng đọc; Kinetic thường dùng tốc độ ΔA/phút. Đổi cách biểu diễn tín hiệu mà giữ nguyên K có thể tạo sai số.'],
 ['QC lệch thì chỉnh factor hoặc slope cho QC vào khoảng?','Trước hết tìm nguyên nhân: vật liệu QC, lô/giá trị đích, hiệu chuẩn, hút mẫu, thuốc thử, nhiệt độ và đường phản ứng. Chỉ thay hệ số theo quy trình được phép, có bằng chứng xác nhận và phê duyệt.']
];

export const releaseChecklist=[
 'Đúng model, phiên bản phần mềm, mã thuốc thử, lô và phiên bản tài liệu.',
 'Đúng loại mẫu, nguyên lý, chế độ đo, bước sóng và chiều phản ứng.',
 'Đúng Vs, R1/R2, pha thuốc thử, thể tích đo và các mốc thời gian.',
 'Đúng blank, calibrator, giá trị theo lô, đơn vị và cách pha loãng.',
 'Blank/hiệu chuẩn đạt; các mức QC và đường phản ứng đạt tiêu chí đơn vị.',
 'Khoảng đo, cờ, rerun/pha loãng và đơn vị truyền LIS đã được kiểm tra.',
 'Đánh giá hiệu năng phù hợp, lưu phiên bản cấu hình và người phê duyệt.'
];
