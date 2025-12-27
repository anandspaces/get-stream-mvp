import { StreamCall, StreamVideo, StreamVideoClient, type User } from '@stream-io/video-react-sdk';
import '@stream-io/video-react-sdk/dist/css/styles.css';
import { MyUILayout } from './components/MyUILayout';

const apiKey = import.meta.env.VITE_API_KEY;
const token = import.meta.env.VITE_TOKEN;
const userId = 'Plucky_Nut';
const callId = '4mjZaFMzaQF2OblDxB7A3';
// initialize the user object
const user: User = {
  id: userId,
  name: 'Oliver',
  image: 'https://getstream.io/random_svg/?id=oliver&name=Oliver',
};

const client = new StreamVideoClient({ apiKey, user, token });
const call = client.call('audio_room', callId);
call.join({
  create: true,
  data: {
    members: [/* { user_id: 'john_smith' }, { user_id: 'jane_doe' } */],
    custom: {
      title: 'React Rooms',
      description: 'Talking about React',
    },
  },
});

export default function App() {
  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        {/** We will introduce the <MyUILayout /> component later */}
        <MyUILayout />
      </StreamCall>
    </StreamVideo>
  );
};