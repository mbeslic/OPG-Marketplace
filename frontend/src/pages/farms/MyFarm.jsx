import { useAuth } from '../../hooks/useAuth';

function MyFarm() {
  const { user } = useAuth();

  return (
    <div>
      <h1>My Farm</h1>
      <p>Welcome {user.name}! This is where you'll manage your farm.</p>
      <p style={{ color: '#666', marginTop: '1rem' }}>
        Coming soon: Farm management features
      </p>
    </div>
  );
}

export default MyFarm;