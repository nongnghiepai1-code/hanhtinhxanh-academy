import React from 'react';
// Lớp chặn lỗi: nếu một màn hình gặp sự cố thì hiện thông báo và nút tải lại thay vì trang trắng.
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) { return { err }; }
  componentDidCatch(err: Error) { console.error('UI error', err); }
  render() {
    if (!this.state.err) return this.props.children;
    return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#4A3B22', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: 360, textAlign: 'center' }}><p style={{ fontSize: 22, fontWeight: 900, color: '#7CF2BF' }}>Có lỗi nhỏ, bạn bấm tải lại nhé</p>
        <p style={{ color: '#555', margin: '8px 0 16px' }}>Tiến độ của bạn vẫn được giữ trong tài khoản.</p>
        <button onClick={() => { this.setState({ err: null }); location.hash = '#/'; location.reload(); }} style={{ background: '#47E0A0', color: '#fff', border: 0, borderRadius: 16, padding: '12px 24px', fontSize: 18, fontWeight: 800 }}>Tải lại</button></div></div>;
  }
}
