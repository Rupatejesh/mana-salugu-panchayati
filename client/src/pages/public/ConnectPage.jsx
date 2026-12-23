import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { io } from 'socket.io-client';
import {
  Ban,
  Mic,
  MicOff,
  MonitorUp,
  Phone,
  PhoneCall,
  PhoneOff,
  ShieldAlert,
  Video,
  VideoOff,
} from 'lucide-react';
import {
  createConnectRoom,
  endConnectRoom,
  fetchConnectConfig,
  fetchConnectRooms,
  getAccessToken,
} from '../../api/apiClient';
import { useAuth } from '../../context/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';

const ROOM_TYPES = [
  { key: 'one_to_one', en: '1-to-1 Video Call', te: '1-to-1 వీడియో కాల్' },
  { key: 'audio_only', en: 'Audio Call', te: 'ఆడియో కాల్' },
  { key: 'panchayat_appointment', en: 'Panchayat Appointment', te: 'పంచాయతీ అపాయింట్‌మెంట్' },
  { key: 'group_meeting', en: 'Authorized Group Meeting', te: 'గ్రూప్ సమావేశం' },
  { key: 'community_meeting', en: 'Virtual Community Meeting', te: 'గ్రామ వర్చువల్ సమావేశం' },
];

export function ConnectPage() {
  const { i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();

  const socketRef = useRef(null);
  const pcRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);

  const [socketState, setSocketState] = useState('disconnected');
  const [activeRoom, setActiveRoom] = useState(null);
  const [incomingCall, setIncomingCall] = useState(null);
  const [callState, setCallState] = useState('idle'); // idle | joining | connected | ended
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [notice, setNotice] = useState('');

  // Create room form
  const [roomType, setRoomType] = useState('one_to_one');
  const [roomTitle, setRoomTitle] = useState('');
  const [purposeNote, setPurposeNote] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');

  const configQ = useQuery({
    queryKey: ['connect-config'],
    queryFn: fetchConnectConfig,
  });

  const roomsQ = useQuery({
    queryKey: ['connect-rooms'],
    queryFn: fetchConnectRooms,
    enabled: isAuthenticated,
  });

  const createRoomMut = useMutation({
    mutationFn: (payload) => createConnectRoom(payload),
    onSuccess: (room) => {
      setRoomTitle('');
      setPurposeNote('');
      setInviteEmail('');
      qc.invalidateQueries({ queryKey: ['connect-rooms'] });
      setNotice(
        isTe
          ? `కాల్ రూమ్ సిద్ధమైంది: ${room.roomCode}`
          : `Room ready: ${room.roomCode} (recording disabled by default)`
      );
    },
    onError: (err) => {
      setNotice(err.response?.data?.error?.message || 'Could not create room.');
    },
  });

  const cleanupMedia = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((tr) => tr.stop());
      localStreamRef.current = null;
    }
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
    setScreenSharing(false);
  }, []);

  const ensurePeerConnection = useCallback(
    (roomCode) => {
      if (pcRef.current) return pcRef.current;
      const iceServers = configQ.data?.iceServers || [{ urls: 'stun:stun.l.google.com:19302' }];
      const pc = new RTCPeerConnection({ iceServers });

      pc.onicecandidate = (e) => {
        if (e.candidate && socketRef.current) {
          socketRef.current.emit('webrtc:ice-candidate', {
            roomCode,
            candidate: e.candidate,
          });
        }
      };

      pc.ontrack = (e) => {
        if (remoteVideoRef.current && e.streams[0]) {
          remoteVideoRef.current.srcObject = e.streams[0];
        }
        setCallState('connected');
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') setCallState('connected');
        if (['failed', 'disconnected', 'closed'].includes(pc.connectionState)) {
          setNotice(
            isTe
              ? 'కనెక్షన్ ముగిసింది లేదా వేరే నెట్‌వర్క్ కోసం TURN సర్వర్ అవసరం.'
              : 'Peer connection closed or waiting (strict NAT networks require a TURN relay).'
          );
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [configQ.data?.iceServers, isTe]
  );

  // Authenticated Socket.IO signaling lifecycle
  useEffect(() => {
    if (!isAuthenticated) return;
    const token = getAccessToken();
    if (!token) return;

    const apiBase = import.meta.env.VITE_API_BASE_URL || '/api/v1';
    const socketOrigin = apiBase.startsWith('http')
      ? new URL(apiBase).origin
      : window.location.origin;

    const socket = io(socketOrigin, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => setSocketState('connected'));
    socket.on('disconnect', () => setSocketState('disconnected'));
    socket.on('connect_error', () => setSocketState('error'));

    socket.on('call:incoming', (payload) => {
      setIncomingCall(payload);
    });

    socket.on('room:peer-joined', async ({ roomCode }) => {
      const pc = pcRef.current;
      if (!pc) return;
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc:offer', { roomCode, sdp: offer });
      } catch {
        setNotice('Could not start WebRTC negotiation.');
      }
    });

    socket.on('webrtc:offer', async ({ roomCode, sdp }) => {
      try {
        const pc = ensurePeerConnection(roomCode);
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', { roomCode, sdp: answer });
      } catch {
        setNotice('Could not answer incoming WebRTC offer.');
      }
    });

    socket.on('webrtc:answer', async ({ sdp }) => {
      try {
        if (pcRef.current) {
          await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
        }
      } catch {
        setNotice('Could not apply remote SDP answer.');
      }
    });

    socket.on('webrtc:ice-candidate', async ({ candidate }) => {
      try {
        if (pcRef.current && candidate) {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        }
      } catch {
        // Ignore stale ICE candidates
      }
    });

    socket.on('call:ended', () => {
      cleanupMedia();
      setActiveRoom(null);
      setCallState('ended');
      setNotice(isTe ? 'కాల్ ముగిసింది.' : 'Call ended.');
    });

    return () => {
      cleanupMedia();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isAuthenticated, ensurePeerConnection, cleanupMedia, isTe]);

  // Explicit user-initiated camera/mic activation ONLY (never auto-activated!)
  const joinRoomWithMedia = async (room, audioOnly = false) => {
    setNotice('');
    setCallState('joining');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: !audioOnly,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      setMicOn(true);
      setCamOn(!audioOnly);

      const pc = ensurePeerConnection(room.roomCode);
      stream.getTracks().forEach((tr) => pc.addTrack(tr, stream));

      setActiveRoom(room);
      socketRef.current?.emit('room:join', { roomCode: room.roomCode }, (ack) => {
        if (!ack?.ok) {
          setNotice(ack?.error || 'Could not join room.');
          cleanupMedia();
          setActiveRoom(null);
          setCallState('idle');
        }
      });
      socketRef.current?.emit('call:invite', {
        roomCode: room.roomCode,
        callKind: audioOnly ? 'audio' : 'video',
      });
    } catch {
      setCallState('idle');
      setNotice(
        isTe
          ? 'కెమెరా/మైక్రోఫోన్ అనుమతి నిరాకరించబడింది లేదా పరికరం అందుబాటులో లేదు.'
          : 'Camera/microphone permission was denied or no device is available. Media is never activated automatically.'
      );
    }
  };

  const toggleMic = () => {
    const track = localStreamRef.current?.getAudioTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setMicOn(track.enabled);
  };

  const toggleCam = () => {
    const track = localStreamRef.current?.getVideoTracks()[0];
    if (!track) return;
    track.enabled = !track.enabled;
    setCamOn(track.enabled);
  };

  const toggleScreenShare = async () => {
    if (!pcRef.current || !activeRoom) return;
    try {
      if (!screenSharing) {
        const display = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = display.getVideoTracks()[0];
        const sender = pcRef.current.getSenders().find((s) => s.track?.kind === 'video');
        if (sender) await sender.replaceTrack(screenTrack);
        screenTrack.onended = () => setScreenSharing(false);
        setScreenSharing(true);
        socketRef.current?.emit('call:screen-share', {
          roomCode: activeRoom.roomCode,
          active: true,
        });
      } else {
        const camTrack = localStreamRef.current?.getVideoTracks()[0];
        const sender = pcRef.current.getSenders().find((s) => s.track?.kind === 'video');
        if (sender && camTrack) await sender.replaceTrack(camTrack);
        setScreenSharing(false);
        socketRef.current?.emit('call:screen-share', {
          roomCode: activeRoom.roomCode,
          active: false,
        });
      }
    } catch {
      setNotice('Screen sharing permission denied or unsupported.');
    }
  };

  const hangUp = async () => {
    if (activeRoom) {
      socketRef.current?.emit('call:end', { roomCode: activeRoom.roomCode });
      try {
        await endConnectRoom(activeRoom.roomCode);
      } catch {
        // non-fatal
      }
    }
    cleanupMedia();
    setActiveRoom(null);
    setCallState('ended');
    qc.invalidateQueries({ queryKey: ['connect-rooms'] });
  };

  const turnConfigured = Boolean(configQ.data?.turnConfigured);

  return (
    <div>
      <PageHeader
        title={isTe ? 'సలుగు కనెక్ట్ — వీడియో & ఆడియో సంభాషణ' : 'Salugu Connect — Real-Time Video & Audio'}
        subtitle={
          isTe
            ? 'సురక్షితమైన 1-to-1 కాల్స్, పంచాయతీ అపాయింట్‌మెంట్లు మరియు అనుమతించబడిన గ్రామ సమావేశాలు.'
            : 'Authenticated WebRTC + Socket.IO calls, Panchayat appointments, and authorized community meetings.'
        }
        breadcrumb={isTe ? 'సలుగు కనెక్ట్' : 'Salugu Connect'}
      />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 min-h-[75vh]">
        {/* Honest STUN/TURN & Privacy Status Banner (reserved height prevents desktop CLS) */}
        <div className="flex min-h-[84px] flex-wrap items-start gap-3 rounded-2xl border border-status-pending/30 bg-gold-100/70 p-4 text-xs leading-relaxed text-ink-900 sm:text-sm">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-status-pending" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {turnConfigured
                ? 'STUN + TURN Relay Configured'
                : isTe
                  ? 'STUN మాత్రమే సిద్ధంగా ఉంది (TURN సర్వర్ ఇంకా కాన్ఫిగర్ చేయబడలేదు) • రికార్డింగ్ ఆఫ్'
                  : 'Public STUN Only (External TURN Relay Not Configured) · Recording Permanently Off'}
            </p>
            <p className="mt-0.5 text-ink-700">{configQ.data?.note}</p>
          </div>
        </div>

        {notice && (
          <p className="rounded-xl border border-forest-700/30 bg-forest-100 px-4 py-3 text-sm font-medium text-forest-900">
            {notice}
          </p>
        )}

        {/* Incoming Call Banner */}
        {incomingCall && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-600 bg-forest-950 p-5 text-ivory-50 shadow-2xl"
          >
            <div className="flex items-center gap-3">
              <PhoneCall className="h-6 w-6 text-gold-100" aria-hidden="true" />
              <div>
                <p className="font-bold text-gold-100">
                  {isTe ? 'ఇన్‌కమింగ్ కాల్' : 'Incoming Call'}: {incomingCall.title}
                </p>
                <p className="text-xs text-ivory-50/80">
                  {incomingCall.fromUser?.fullName} · {incomingCall.roomCode}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const roomObj = { roomCode: incomingCall.roomCode, title: incomingCall.title };
                  socketRef.current?.emit('call:accept', { roomCode: incomingCall.roomCode });
                  setIncomingCall(null);
                  joinRoomWithMedia(roomObj, incomingCall.callKind === 'audio');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-status-verified px-4 py-2 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{isTe ? 'స్వీకరించు' : 'Accept'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  socketRef.current?.emit('call:reject', { roomCode: incomingCall.roomCode });
                  setIncomingCall(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-status-danger px-4 py-2 text-sm font-semibold text-white"
              >
                <PhoneOff className="h-4 w-4" aria-hidden="true" />
                <span>{isTe ? 'తిరస్కరించు' : 'Reject'}</span>
              </button>
            </div>
          </div>
        )}

        {!isAuthenticated ? (
          <div className="rounded-2xl border border-sand-200 bg-surface p-10 text-center shadow-soft">
            <Video className="mx-auto h-10 w-10 text-forest-700" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-bold text-forest-900">
              {isTe ? 'సలుగు కనెక్ట్ కోసం సైన్ ఇన్ చేయండి' : 'Sign In Required for Salugu Connect'}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
              {isTe
                ? 'గోప్యత మరియు భద్రత కోసం అన్ని వీడియో/ఆడియో కాల్స్ ధృవీకరించబడిన సభ్యుల మధ్య మాత్రమే అనుమతించబడతాయి.'
                : 'All calls require JWT-authenticated signaling and explicit camera/microphone consent.'}
            </p>
            <Link
              to="/login"
              className="mt-5 inline-flex rounded-xl bg-forest-900 px-6 py-2.5 text-sm font-semibold text-ivory-50"
            >
              {isTe ? 'సైన్ ఇన్' : 'Sign In'}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            {/* Active Call Stage */}
            <section className="rounded-2xl border border-sand-200 bg-forest-950 p-5 text-ivory-50 shadow-card">
              <div className="mb-3 flex items-center justify-between text-xs">
                <span className="font-semibold text-gold-100">
                  {activeRoom
                    ? `${activeRoom.title} (${activeRoom.roomCode})`
                    : isTe
                      ? 'సంగం స్థితి'
                      : 'Call Stage'}
                </span>
                <span className="rounded-full bg-forest-800 px-2.5 py-0.5 text-[11px]">
                  Socket: {socketState} · {callState}
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="relative aspect-video overflow-hidden rounded-xl bg-forest-900">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded bg-forest-950/75 px-2 py-0.5 text-[10px]">
                    {isTe ? 'మీరు (కెమెరా అనుమతి తర్వాత మాత్రమే)' : 'You (explicit permission)'}
                  </span>
                </div>
                <div className="relative aspect-video overflow-hidden rounded-xl bg-forest-900">
                  <video
                    ref={remoteVideoRef}
                    autoPlay
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 rounded bg-forest-950/75 px-2 py-0.5 text-[10px]">
                    {isTe ? 'ఇతర సభ్యుడు' : 'Remote Participant'}
                  </span>
                </div>
              </div>

              {/* Call Controls */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  disabled={!activeRoom}
                  onClick={toggleMic}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold hover:bg-forest-700 disabled:opacity-40"
                >
                  {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                  <span>{micOn ? (isTe ? 'మ్యూట్' : 'Mute') : isTe ? 'అన్‌మ్యూట్' : 'Unmute'}</span>
                </button>
                <button
                  type="button"
                  disabled={!activeRoom}
                  onClick={toggleCam}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold hover:bg-forest-700 disabled:opacity-40"
                >
                  {camOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                  <span>
                    {camOn ? (isTe ? 'కెమెరా ఆఫ్' : 'Camera Off') : isTe ? 'కెమెరా ఆన్' : 'Camera On'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!activeRoom}
                  onClick={toggleScreenShare}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-forest-800 px-4 py-2 text-xs font-semibold hover:bg-forest-700 disabled:opacity-40"
                >
                  <MonitorUp className="h-4 w-4" />
                  <span>
                    {screenSharing
                      ? isTe
                        ? 'స్క్రీన్ ఆపు'
                        : 'Stop Share'
                      : isTe
                        ? 'స్క్రీన్ షేర్'
                        : 'Share Screen'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={!activeRoom}
                  onClick={hangUp}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-status-danger px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
                >
                  <PhoneOff className="h-4 w-4" />
                  <span>{isTe ? 'ముగించు' : 'End Call'}</span>
                </button>
              </div>
              <p className="mt-3 text-center text-[11px] text-ivory-50/70">
                <Ban className="mr-1 inline h-3 w-3" aria-hidden="true" />
                {isTe
                  ? 'కాల్ రికార్డింగ్ డిఫాల్ట్‌గా నిలిపివేయబడింది. గరిష్ట మెష్ సభ్యులు: 6.'
                  : 'Call recording is disabled by default. Max mesh group size: 6 participants.'}
              </p>
            </section>

            {/* Create Room & Rooms List */}
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createRoomMut.mutate({
                    type: roomType,
                    title: roomTitle.trim(),
                    purposeNote: purposeNote.trim(),
                    participantEmails: inviteEmail.trim() ? [inviteEmail.trim()] : undefined,
                    maxParticipants:
                      roomType === 'group_meeting' || roomType === 'community_meeting' ? 6 : 2,
                  });
                }}
                className="space-y-3 rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
              >
                <h2 className="text-base font-bold text-forest-900">
                  {isTe ? 'కొత్త కాల్ / సమావేశం' : 'New Call or Appointment'}
                </h2>
                <select
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value)}
                  className="w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                >
                  {ROOM_TYPES.map((rt) => (
                    <option key={rt.key} value={rt.key}>
                      {isTe ? rt.te : rt.en}
                    </option>
                  ))}
                </select>
                <input
                  required
                  placeholder={isTe ? 'సమావేశం పేరు...' : 'Call / meeting title'}
                  value={roomTitle}
                  onChange={(e) => setRoomTitle(e.target.value)}
                  className="w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                />
                <input
                  type="email"
                  placeholder={isTe ? 'ఆహ్వానించే సభ్యుని ఇమెయిల్ (ఐచ్ఛికం)' : 'Participant email (optional)'}
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  className="w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                />
                <input
                  placeholder={isTe ? 'విషయం / ఉద్దేశ్యం' : 'Purpose note (optional)'}
                  value={purposeNote}
                  onChange={(e) => setPurposeNote(e.target.value)}
                  className="w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={createRoomMut.isPending}
                  className="w-full rounded-xl bg-terracotta-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-700"
                >
                  {isTe ? 'రూమ్ సృష్టించు' : 'Create Room'}
                </button>
              </form>

              <div className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft">
                <h2 className="mb-3 text-base font-bold text-forest-900">
                  {isTe ? 'మీ కాల్ రూమ్‌లు' : 'Your Call Rooms'}
                </h2>
                {(roomsQ.data?.items || []).length === 0 ? (
                  <p className="text-xs text-ink-600">
                    {isTe ? 'ఇంకా రూమ్‌లు లేవు.' : 'No call rooms yet.'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {roomsQ.data.items.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand-200 bg-ivory-50 p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-forest-900">{r.title}</p>
                          <p className="text-ink-600">
                            {r.roomCode} · {r.type.replace(/_/g, ' ')} · {r.status}
                          </p>
                        </div>
                        {!['ended', 'cancelled', 'rejected'].includes(r.status) && (
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => joinRoomWithMedia(r, false)}
                              className="inline-flex items-center gap-1 rounded-lg bg-forest-900 px-3 py-1.5 font-semibold text-ivory-50"
                            >
                              <Video className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isTe ? 'వీడియో' : 'Video'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => joinRoomWithMedia(r, true)}
                              className="inline-flex items-center gap-1 rounded-lg border border-forest-900 px-3 py-1.5 font-semibold text-forest-900"
                            >
                              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{isTe ? 'ఆడియో' : 'Audio'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
