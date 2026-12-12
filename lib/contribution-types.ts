export const contributionCategories = ['Thiết bị', 'Huyết học', 'Sinh hoá', 'Vi sinh', 'Miễn dịch', 'Đông máu', 'Sinh học phân tử', 'Giải phẫu bệnh', 'Quản lý chất lượng', 'Khác'];
export type Contribution = {
  id: string; contentType: 'image' | 'article'; authorName: string; title: string; body: string; category: string;
  instrumentId: string | null; imageUrl: string | null;
  status: 'pending' | 'approved' | 'rejected'; reviewNote: string; createdAt: number;
};
