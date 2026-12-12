export type Scenario='routine'|'qc-hold'|'barcode-hold';
export type AutomationState={route:number[];cursor:number;done:boolean;retest:boolean};
export const initialAutomation=():AutomationState=>({route:[0,1,2,3,4,5,6,7,8,9],cursor:0,done:false,retest:false});
export function automationBlocked(state:AutomationState,scenario:Scenario){const current=state.route[state.cursor];return (scenario==='barcode-hold'&&current===1)||(scenario==='qc-hold'&&current===7)}
export function advanceAutomation(state:AutomationState,scenario:Scenario):AutomationState{
  if(state.done||automationBlocked(state,scenario))return state;
  if(state.cursor===state.route.length-1)return {...state,done:true};
  return {...state,cursor:state.cursor+1};
}
export function retrieveAutomation(state:AutomationState):AutomationState{
  if(!state.done||state.retest)return state;
  return {route:[10,4,5,6,7,8,9],cursor:0,done:false,retest:true};
}
export const rocheStages=[
  {title:'Lấy mẫu & định danh',short:'Lấy mẫu',module:'Nhân viên y tế',zone:'Trước tự động hoá',detail:'Nhân viên được đào tạo thực hiện lấy mẫu và định danh. Mô phỏng bắt đầu với một ống mẫu đã chuẩn bị phù hợp.',status:'Chuẩn bị mẫu minh hoạ',x:130,y:105},
  {title:'Tiếp nhận & mã vạch',short:'Tiếp nhận',module:'Điểm nạp mẫu',zone:'Tiền phân tích',detail:'Đối chiếu thông tin mẫu với chỉ định. Mã vạch không đọc được sẽ đưa mẫu sang trạng thái chờ xử lý.',status:'Đối chiếu LAB-DEMO-001',x:365,y:105},
  {title:'Ly tâm tự động',short:'Ly tâm',module:'cobas 8100 · chức năng tiền phân tích',zone:'Tiền phân tích',detail:'Nhánh minh hoạ dành cho mẫu cần ly tâm. Cấu hình vận hành phụ thuộc loại mẫu và quy trình xét nghiệm.',status:'Chuẩn bị phần mẫu cho phân tích',x:600,y:105},
  {title:'Mở nắp & chia mẫu',short:'Chuẩn bị',module:'cobas 8100 · chức năng tiền phân tích',zone:'Tiền phân tích',detail:'Mở nắp, chuẩn bị ống thứ cấp và chia mẫu khi cần. Liên kết định danh được giữ trong hành trình mẫu.',status:'Chuẩn bị nhánh mẫu xét nghiệm',x:835,y:105},
  {title:'Vận chuyển & phân tuyến',short:'Vận chuyển',module:'Hệ vận chuyển · ví dụ CCM',zone:'Tuyến tự động',detail:'Điều phối mẫu đến thiết bị đã kết nối theo chỉ định. Cách nối mô-đun phụ thuộc thiết kế của từng phòng xét nghiệm.',status:'Định tuyến theo chỉ định',x:835,y:300},
  {title:'Phân tích sinh hoá',short:'Sinh hoá',module:'Mô-đun cobas c',zone:'Phân tích',detail:'Thực hiện phép đo sinh hoá được yêu cầu. Hệ máy, thuốc thử và loại mẫu cần phù hợp với xét nghiệm.',status:'Đang mô phỏng phép đo sinh hoá',x:600,y:300},
  {title:'Phân tích miễn dịch',short:'Miễn dịch',module:'cobas e 801',zone:'Phân tích',detail:'Mô-đun điện hoá phát quang thực hiện xét nghiệm miễn dịch. Không phải mọi mẫu đều cần đi qua cả sinh hoá và miễn dịch.',status:'Đang mô phỏng phép đo miễn dịch',x:365,y:300},
  {title:'QC & duyệt kết quả',short:'Kiểm soát',module:'Lớp phần mềm / quy tắc đã xác nhận',zone:'Kiểm soát kết quả',detail:'Kiểm tra trạng thái QC và cờ kết quả trước khi phát hành. Đây là điểm kiểm soát logic, không phải một trạm phần cứng. Tự động duyệt chỉ áp dụng cho quy tắc đã được xác nhận.',status:'Kiểm tra điều kiện phát hành kết quả',x:130,y:300},
  {title:'Đóng nắp sau phân tích',short:'Đóng nắp',module:'Chức năng hậu phân tích',zone:'Hậu phân tích',detail:'Mẫu được chuẩn bị cho lưu giữ theo quy trình. Thời gian và điều kiện bảo quản phụ thuộc xét nghiệm và độ ổn định của mẫu.',status:'Chuẩn bị mẫu để lưu giữ',x:130,y:495},
  {title:'Lưu mẫu & truy vết',short:'Lưu mẫu',module:'Ví dụ: cobas p 701',zone:'Hậu phân tích',detail:'Kho lưu mẫu tự động ghi nhận vị trí ống và hỗ trợ lấy lại mẫu. Thời hạn lưu phải được cấu hình phù hợp; dữ liệu vị trí dưới đây chỉ là minh hoạ.',status:'Vị trí minh hoạ: kho A · giá 03 · ô 12',x:600,y:495},
  {title:'Truy xuất mẫu lưu',short:'Truy xuất',module:'Ví dụ: cobas p 701',zone:'Xét nghiệm bổ sung',detail:'Yêu cầu bổ sung kích hoạt truy xuất mẫu phù hợp từ kho lưu. Mô phỏng đưa mẫu trở lại tuyến phân tích rồi lưu lại.',status:'Truy xuất LAB-DEMO-001 để chạy bổ sung',x:600,y:495}
];
