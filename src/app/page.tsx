import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col bg-white">
      {/* ===== HEADER ===== */}
      <header className="flex items-center justify-between px-10 py-5 bg-yellow-100 shadow">
        <div className="text-2xl font-bold text-orange-500 tracking-wide">
          ASL
        </div>

        <Link
          href="/login"
          className="px-6 py-2 border border-orange-500 text-orange-400 rounded-full hover:bg-orange-500 hover:text-slate-900 transition"
        >
          Login
        </Link>
      </header>

      {/* ===== HERO ===== */}
      <section className="flex-1 flex items-center justify-center bg-white">
        <div className="text-center max-w-3xl px-6">
          <h1 className="text-5xl font-extrabold text-gray-900 mb-6">
            ADVANCED & SIMPLE LOGISTICS
          </h1>

          <p className="text-lg text-gray-700 mb-10">
            Nền tảng quản lý phiếu nhập / xuất PDF dành cho doanh nghiệp logistics.
            Giúp bạn upload, theo dõi và xử lý chứng từ nhanh chóng – chính xác – minh bạch.
          </p>

          <div className="flex justify-center gap-4">
            <Link
              href="/login"
              className="px-8 py-3 bg-orange-500 text-white rounded-md font-semibold hover:bg-orange-600 transition"
            >
              Bắt đầu sử dụng
            </Link>

            <a
              href="#features"
              className="px-8 py-3 border border-gray-300 text-gray-700 rounded-md font-semibold hover:bg-gray-100 transition"
            >
              Tìm hiểu thêm
            </a>
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section
        id="features"
        className="py-20 bg-gray-50 px-10"
      >
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-10 text-center">
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Upload PDF
            </h3>
            <p className="text-gray-700">
              Upload nhanh phiếu nhập / xuất PDF và lưu trữ an toàn trên Cloudinary.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Quản lý trạng thái
            </h3>
            <p className="text-gray-700">
              Theo dõi trạng thái xử lý: chờ thanh toán, đang xử lý, hoàn tất.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              Phân quyền rõ ràng
            </h3>
            <p className="text-gray-700">
              User chỉ xem dữ liệu của mình, admin duyệt và xử lý tập trung.
            </p>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="bg-slate-900 text-gray-400 text-sm py-6 text-center">
        © {new Date().getFullYear()} ASL – Advanced & Simple Logistics. All rights reserved.
      </footer>
    </main>
  );
}
