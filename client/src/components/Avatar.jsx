// Shows the profile photo, or the first letter of the name if there is no photo
export default function Avatar({ user, size = 40 }) {
  const style = { width: size, height: size };
  if (user?.photo) return <img className="avatar" style={style} src={user.photo} alt={user.name} />;
  return (
    <div className="avatar placeholder" style={{ ...style, fontSize: size / 2.5 }}>
      {(user?.name || '?').charAt(0).toUpperCase()}
    </div>
  );
}
