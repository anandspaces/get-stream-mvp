import { useCallback, useEffect, useState } from 'react';
import { 
  StreamCall, 
  StreamVideo, 
  StreamVideoClient,
  useCall,
  useCallStateHooks,
  Avatar,
  ParticipantsAudio,
  SfuModels,
  type User,
  type StreamVideoParticipant,
  type PermissionRequestEvent 
} from '@stream-io/video-react-sdk';
import { Mic, MicOff, Radio, Square, Users } from 'lucide-react';

// Component: Mic Button
const MyMicButton = () => {
  const { useMicrophoneState } = useCallStateHooks();
  const { microphone, isMute } = useMicrophoneState();
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      if (isMute) {
        await microphone.enable();
      } else {
        await microphone.disable();
      }
    } catch (error) {
      console.error('Error toggling microphone:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
        isMute 
          ? 'bg-red-500 hover:bg-red-600 text-white' 
          : 'bg-gray-700 hover:bg-gray-600 text-white'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
      aria-label={isMute ? 'Unmute microphone' : 'Mute microphone'}
    >
      {isMute ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
      {isMute ? 'Unmute' : 'Mute'}
    </button>
  );
};

// Component: Live Button
const MyLiveButton = () => {
  const call = useCall();
  const { useIsCallLive } = useCallStateHooks();
  const isLive = useIsCallLive();
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    try {
      if (isLive) {
        await call?.stopLive();
      } else {
        await call?.goLive();
      }
    } catch (error) {
      console.error('Error toggling live status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isLoading}
      className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
        isLive 
          ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse' 
          : 'bg-green-500 hover:bg-green-600 text-white'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
      aria-label={isLive ? 'Stop broadcasting' : 'Start broadcasting'}
    >
      {isLive ? <Square className="w-5 h-5" /> : <Radio className="w-5 h-5" />}
      {isLive ? 'Stop Live' : 'Go Live'}
    </button>
  );
};

// Component: Controls Panel
const MyControlsPanel = () => {
  return (
    <div className="flex items-center justify-center gap-4 p-6 bg-gray-800 rounded-xl shadow-lg">
      <MyMicButton />
      <MyLiveButton />
    </div>
  );
};

// Component: Description Panel
const MyDescriptionPanel = () => {
  const { useCallCustomData, useParticipants } = useCallStateHooks();
  const custom = useCallCustomData();
  const participants = useParticipants();

  return (
    <div className="bg-linear-to-r from-purple-600 to-blue-600 rounded-xl p-8 shadow-xl">
      <h2 className="text-3xl font-bold text-white mb-2">
        {custom?.title ?? 'Audio Room'}
      </h2>
      <p className="text-purple-100 text-lg mb-4">
        {custom?.description ?? 'Join the conversation'}
      </p>
      <div className="flex items-center gap-2 text-white">
        <Users className="w-5 h-5" />
        <span className="font-semibold">{participants.length} participants</span>
      </div>
    </div>
  );
};

// Component: Participant
const MyParticipant = ({ participant }: { participant: StreamVideoParticipant }) => {
  const { isSpeaking } = participant;

  return (
    <div 
      className={`flex items-center gap-3 p-4 rounded-lg transition-all ${
        isSpeaking 
          ? 'bg-green-500/20 ring-2 ring-green-500' 
          : 'bg-gray-700 hover:bg-gray-600'
      }`}
    >
      <div className="relative">
        <Avatar imageSrc={participant.image} className="w-12 h-12 rounded-full" />
        {isSpeaking && (
          <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-gray-800 animate-pulse" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium truncate">{participant.name}</p>
        <p className="text-gray-400 text-sm">
          {isSpeaking ? 'Speaking...' : 'Listening'}
        </p>
      </div>
    </div>
  );
};

// Component: Participants Panel
const MyParticipantsPanel = () => {
  const hasAudio = (p: StreamVideoParticipant) =>
    p.publishedTracks.includes(SfuModels.TrackType.AUDIO);

  const { useParticipants } = useCallStateHooks();
  const participants = useParticipants();
  const speakers = participants.filter((p) => hasAudio(p));
  const listeners = participants.filter((p) => !hasAudio(p));

  return (
    <div className="space-y-6">
      <ParticipantsAudio participants={speakers} />
      
      {speakers.length > 0 && (
        <div>
          <h4 className="text-white font-semibold text-lg mb-3 flex items-center gap-2">
            <Mic className="w-5 h-5 text-green-500" />
            Speakers ({speakers.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {speakers.map((p) => (
              <MyParticipant participant={p} key={p.sessionId} />
            ))}
          </div>
        </div>
      )}

      {listeners.length > 0 && (
        <div>
          <h4 className="text-white font-semibold text-lg mb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            Listeners ({listeners.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {listeners.map((p) => (
              <MyParticipant participant={p} key={p.sessionId} />
            ))}
          </div>
        </div>
      )}

      {participants.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No participants yet</p>
        </div>
      )}
    </div>
  );
};

// Component: Permission Requests Panel
const MyPermissionRequestsPanel = () => {
  const call = useCall();
  const [permissionRequests, setPermissionRequests] = useState<PermissionRequestEvent[]>([]);

  useEffect(() => {
    const unsubscribe = call?.on('call.permission_request', (event) => {
      const request = event as PermissionRequestEvent;
      setPermissionRequests((reqs) => [...reqs, request]);
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [call]);

  const handlePermissionRequest = useCallback(
    async (request: PermissionRequestEvent, accept: boolean) => {
      const { user, permissions } = request;
      try {
        if (accept) {
          await call?.grantPermissions(user.id, permissions);
        } else {
          await call?.revokePermissions(user.id, permissions);
        }
        setPermissionRequests((reqs) => reqs.filter((req) => req !== request));
      } catch (err) {
        console.error('Error handling permission request:', err);
      }
    },
    [call],
  );

  if (!permissionRequests.length) return null;

  return (
    <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-6">
      <h4 className="text-yellow-500 font-semibold text-lg mb-4">Permission Requests</h4>
      <div className="space-y-3">
        {permissionRequests.map((request) => (
          <div 
            key={request.user.id}
            className="flex items-center justify-between gap-4 p-4 bg-gray-800 rounded-lg"
          >
            <span className="text-white flex-1">
              <strong>{request.user.name}</strong> wants to {request.permissions.join(', ')}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => handlePermissionRequest(request, true)}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
              >
                Approve
              </button>
              <button
                onClick={() => handlePermissionRequest(request, false)}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
              >
                Deny
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Component: UI Layout
const MyUILayout = () => {
  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <MyDescriptionPanel />
        <MyParticipantsPanel />
        <MyPermissionRequestsPanel />
        <MyControlsPanel />
      </div>
    </div>
  );
};

// Main App Component
export default function App() {
  const [client, setClient] = useState<StreamVideoClient | null>(null);
  const [call, setCall] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeCall = async () => {
      try {
        // In production, get these from your backend
        const apiKey = import.meta.env.VITE_API_KEY;
        const token = import.meta.env.TOKEN;
        const userId = 'Plucky_Nut';
        const callId = '4mjZaFMzaQF2OblDxB7A3';

        const user: User = {
          id: userId,
          name: 'Oliver',
          image: 'https://getstream.io/random_svg/?id=oliver&name=Oliver',
        };

        const videoClient = new StreamVideoClient({ apiKey, user, token });
        const audioCall = videoClient.call('audio_room', callId);
        
        await audioCall.join({
          create: true,
          data: {
            members: [],
            custom: {
              title: 'React Audio Room',
              description: 'Discussing the latest in React development',
            },
          },
        });

        setClient(videoClient);
        setCall(audioCall);
      } catch (err) {
        console.error('Failed to initialize call:', err);
        setError('Failed to connect to audio room');
      }
    };

    initializeCall();

    return () => {
      call?.leave();
      client?.disconnectUser();
    };
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-6">
        <div className="bg-red-500/10 border border-red-500 rounded-xl p-8 max-w-md">
          <h2 className="text-red-500 text-xl font-bold mb-2">Connection Error</h2>
          <p className="text-gray-300">{error}</p>
        </div>
      </div>
    );
  }

  if (!client || !call) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 text-lg">Connecting to audio room...</p>
        </div>
      </div>
    );
  }

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <MyUILayout />
      </StreamCall>
    </StreamVideo>
  );
}