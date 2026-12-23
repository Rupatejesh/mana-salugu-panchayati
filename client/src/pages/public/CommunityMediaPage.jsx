import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Camera,
  Flag,
  FolderPlus,
  Heart,
  MessageSquare,
  ShieldAlert,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import {
  addCommunityComment,
  createCommunityAlbum,
  createCommunityPost,
  deleteCommunityPost,
  fetchCommunityAlbums,
  fetchCommunityComments,
  fetchCommunityMediaStatus,
  fetchCommunityPosts,
  fetchMyCommunityPosts,
  reportCommunityPost,
  toggleCommunityLike,
  updateCommunityPost,
} from '../../api/apiClient';
import { useAuth } from '../../context/useAuth';
import { PageHeader } from '../../components/ui/PageHeader';

const CATEGORIES = [
  { key: 'all', en: 'All', te: 'అన్నీ' },
  { key: 'village_memories', en: 'Village Memories', te: 'గ్రామ జ్ఞాపకాలు' },
  { key: 'festivals', en: 'Festivals', te: 'ఉత్సవాలు' },
  { key: 'agriculture', en: 'Agriculture', te: 'వ్యవసాయం' },
  { key: 'education', en: 'Education', te: 'విద్య' },
  { key: 'youth', en: 'Youth', te: 'యువత' },
  { key: 'sports', en: 'Sports', te: 'క్రీడలు' },
  { key: 'development', en: 'Development', te: 'అభివృద్ధి' },
  { key: 'culture', en: 'Culture', te: 'సంస్కృతి' },
  { key: 'community_achievements', en: 'Achievements', te: 'విజయాలు' },
];

export function CommunityMediaPage() {
  const { i18n } = useTranslation();
  const isTe = i18n.language === 'te';
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();

  const [tab, setTab] = useState('gallery'); // gallery | albums | share | mine
  const [category, setCategory] = useState('all');
  const [activePost, setActivePost] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [reportReason, setReportReason] = useState('inappropriate');
  const [showReportBox, setShowReportBox] = useState(false);
  const [feedback, setFeedback] = useState('');

  // Share form (for verified HTTPS/Cloudinary assets)
  const [mediaType, setMediaType] = useState('image');
  const [mediaUrl, setMediaUrl] = useState('');
  const [captionEn, setCaptionEn] = useState('');
  const [captionTe, setCaptionTe] = useState('');
  const [postCat, setPostCat] = useState('village_memories');
  const [privacy, setPrivacy] = useState('public');
  const [isAuthenticPhoto, setIsAuthenticPhoto] = useState(true);
  const [attribution, setAttribution] = useState('');
  const [rightsConfirmed, setRightsConfirmed] = useState(false);
  const [peopleConsent, setPeopleConsent] = useState(false);
  const [involvesMinors, setInvolvesMinors] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [exifStripped, setExifStripped] = useState(false);

  // Album form
  const [albumTitleEn, setAlbumTitleEn] = useState('');
  const [albumTitleTe, setAlbumTitleTe] = useState('');

  const statusQ = useQuery({
    queryKey: ['community-media-status'],
    queryFn: fetchCommunityMediaStatus,
  });
  const postsQ = useQuery({
    queryKey: ['community-media-posts', category],
    queryFn: () => fetchCommunityPosts(category === 'all' ? {} : { category }),
  });
  const albumsQ = useQuery({
    queryKey: ['community-media-albums'],
    queryFn: fetchCommunityAlbums,
  });
  const mineQ = useQuery({
    queryKey: ['community-media-mine'],
    queryFn: fetchMyCommunityPosts,
    enabled: isAuthenticated && tab === 'mine',
  });
  const commentsQ = useQuery({
    queryKey: ['community-media-comments', activePost?.id],
    queryFn: () => fetchCommunityComments(activePost.id),
    enabled: Boolean(activePost?.id && activePost.moderationStatus === 'approved'),
  });

  const likeMut = useMutation({
    mutationFn: (id) => toggleCommunityLike(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['community-media-posts'] }),
  });

  const commentMut = useMutation({
    mutationFn: ({ id, body }) => addCommunityComment(id, body),
    onSuccess: () => {
      setCommentText('');
      qc.invalidateQueries({ queryKey: ['community-media-comments', activePost?.id] });
      qc.invalidateQueries({ queryKey: ['community-media-posts'] });
    },
  });

  const reportMut = useMutation({
    mutationFn: ({ id, reason }) => reportCommunityPost(id, { reason }),
    onSuccess: () => {
      setShowReportBox(false);
      setFeedback(
        isTe ? 'నివేదిక నమోదు చేయబడింది. సమీక్షించబడుతుంది.' : 'Report submitted for moderation review.'
      );
    },
  });

  const deleteMut = useMutation({
    mutationFn: (id) => deleteCommunityPost(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['community-media-mine'] });
      qc.invalidateQueries({ queryKey: ['community-media-posts'] });
    },
  });

  const privacyMut = useMutation({
    mutationFn: ({ id, nextPrivacy }) => updateCommunityPost(id, { privacy: nextPrivacy }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['community-media-mine'] }),
  });

  const createAlbumMut = useMutation({
    mutationFn: (payload) => createCommunityAlbum(payload),
    onSuccess: () => {
      setAlbumTitleEn('');
      setAlbumTitleTe('');
      qc.invalidateQueries({ queryKey: ['community-media-albums'] });
      setFeedback(isTe ? 'ఆల్బమ్ సృష్టించబడింది.' : 'Album created successfully.');
    },
  });

  const createPostMut = useMutation({
    mutationFn: (payload) => createCommunityPost(payload),
    onSuccess: () => {
      setMediaUrl('');
      setCaptionEn('');
      setCaptionTe('');
      setAttribution('');
      setRightsConfirmed(false);
      setPeopleConsent(false);
      setInvolvesMinors(false);
      setGuardianConsent(false);
      setFeedback(
        isTe
          ? 'సమర్పించబడింది! సమీక్ష (Moderation) తర్వాత పబ్లిక్ గ్యాలరీలో కనిపిస్తుంది.'
          : 'Submitted! Your post will appear publicly after moderation approval.'
      );
      qc.invalidateQueries({ queryKey: ['community-media-mine'] });
    },
    onError: (err) => {
      setFeedback(err.response?.data?.error?.message || 'Submission failed.');
    },
  });

  const storageConfigured = Boolean(statusQ.data?.storage?.configured);
  const posts = postsQ.data?.items || [];
  const albums = albumsQ.data?.items || [];
  const myPosts = mineQ.data?.items || [];

  const handleCreatePost = (e) => {
    e.preventDefault();
    setFeedback('');
    createPostMut.mutate({
      mediaType,
      mediaUrl: mediaUrl.trim(),
      storageKey: `community/${postCat}/${Date.now()}`,
      mimeType: mediaType === 'image' ? 'image/jpeg' : 'video/mp4',
      sizeBytes: 1024,
      caption: { en: captionEn.trim(), te: captionTe.trim() },
      category: postCat,
      privacy,
      isAuthenticPhoto,
      attribution: attribution.trim(),
      consent: {
        peopleConsentConfirmed: peopleConsent,
        involvesMinors,
        guardianConsentConfirmed: guardianConsent,
        exifStrippedConfirmed: exifStripped,
        rightsConfirmed,
      },
    });
  };

  return (
    <div>
      <PageHeader
        title={isTe ? 'సలుగు కమ్యూనిటీ మీడియా' : 'Salugu Community Media'}
        subtitle={
          isTe
            ? 'మన గ్రామ జ్ఞాపకాలు, ఉత్సవాలు, వ్యవసాయం, విద్య, క్రీడలు మరియు విజయాలను గౌరవంగా పంచుకోండి.'
            : 'Share authentic village memories, festivals, agriculture, education, sports, and community achievements with consent and moderation.'
        }
        breadcrumb={isTe ? 'కమ్యూనిటీ మీడియా' : 'Community Media'}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Honest Storage Provider Status Banner */}
        <div
          className={`mb-6 flex flex-wrap items-start gap-3 rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
            storageConfigured
              ? 'border-status-verified/30 bg-forest-100/70 text-forest-900'
              : 'border-status-pending/30 bg-gold-100/70 text-ink-900'
          }`}
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-status-pending" aria-hidden="true" />
          <div>
            <p className="font-bold">
              {storageConfigured
                ? isTe
                  ? 'క్లౌడినరీ స్టోరేజ్ సిద్ధంగా ఉంది'
                  : 'Cloudinary Signed Uploads Enabled'
                : isTe
                  ? 'ఫైల్ అప్‌లోడ్ స్టోరేజ్ ఇంకా కాన్ఫిగర్ చేయబడలేదు'
                  : 'Direct Cloud File Upload Not Yet Configured'}
            </p>
            <p className="mt-0.5 text-ink-700">
              {storageConfigured
                ? statusQ.data?.storage?.statusNote
                : isTe
                  ? 'అప్‌లోడ్‌లు నిజమైన Cloudinary కీలను (server/.env) సెట్ చేసే వరకు నిలిపివేయబడ్డాయి. ఇప్పటికే గల HTTPS మీడియా లింక్‌లను మాత్రమే సమర్పించగలరు — నకిలీ అప్‌లోడ్‌లు చూపబడవు.'
                  : 'Live binary file uploads remain honestly disabled until Cloudinary credentials are configured in server/.env (see docs/CLOUDINARY_SETUP_GUIDE.md). Zero fake uploads are simulated.'}
            </p>
          </div>
        </div>

        {feedback && (
          <p className="mb-5 rounded-xl border border-forest-700/30 bg-forest-100 px-4 py-3 text-sm font-medium text-forest-900">
            {feedback}
          </p>
        )}

        {/* Accessible Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 border-b border-sand-200 pb-3" role="tablist">
          {[
            { id: 'gallery', en: 'Community Gallery', te: 'గ్యాలరీ' },
            { id: 'albums', en: 'Albums', te: 'ఆల్బమ్‌లు' },
            { id: 'share', en: 'Share Memory', te: 'పంచుకోండి' },
            { id: 'mine', en: 'My Submissions', te: 'నా పోస్ట్‌లు' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === item.id
                  ? 'bg-forest-900 text-ivory-50'
                  : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
              }`}
            >
              {isTe ? item.te : item.en}
            </button>
          ))}
        </div>

        {/* Gallery Tab */}
        {tab === 'gallery' && (
          <div>
            <div className="mb-6 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    category === c.key
                      ? 'bg-terracotta-600 text-white'
                      : 'border border-sand-200 bg-surface text-ink-700 hover:bg-sand-100'
                  }`}
                >
                  {isTe ? c.te : c.en}
                </button>
              ))}
            </div>

            {posts.length === 0 ? (
              <div className="rounded-2xl border border-sand-200 bg-surface p-10 text-center shadow-soft">
                <Camera className="mx-auto h-10 w-10 text-forest-700/60" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-bold text-forest-900">
                  {isTe ? 'ఇంకా ఆమోదించబడిన కమ్యూనిటీ పోస్ట్‌లు లేవు' : 'No Approved Community Posts Yet'}
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-ink-600">
                  {isTe
                    ? 'నిజమైన గ్రామ ఫోటోలు మరియు వీడియోలను యజమాని లేదా నమోదైన సభ్యులు సమ్మతితో పంచుకున్న తర్వాతే ఇక్కడ కనిపిస్తాయి. నకిలీ చిత్రాలు జోడించబడవు.'
                    : 'Only authentic, consent-cleared village photographs and videos approved through moderation appear here. Zero placeholder or AI images are disguised as real Salugu photos.'}
                </p>
                <button
                  type="button"
                  onClick={() => setTab('share')}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-forest-800"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{isTe ? 'మీ జ్ఞాపకాన్ని పంచుకోండి' : 'Share a Memory'}</span>
                </button>
              </div>
            ) : (
              <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="break-inside-avoid overflow-hidden rounded-2xl border border-sand-200 bg-surface shadow-soft"
                  >
                    <button
                      type="button"
                      onClick={() => setActivePost(post)}
                      className="block w-full text-left"
                    >
                      {post.mediaType === 'image' ? (
                        <img
                          src={post.thumbnailUrl || post.mediaUrl}
                          alt={isTe ? post.caption?.te || post.caption?.en : post.caption?.en}
                          loading="lazy"
                          className="w-full object-cover"
                        />
                      ) : (
                        <div className="flex aspect-video items-center justify-center bg-forest-950 text-gold-100">
                          <Video className="h-10 w-10" aria-hidden="true" />
                        </div>
                      )}
                    </button>
                    <div className="p-4">
                      <span className="inline-flex rounded-full bg-sand-100 px-2.5 py-0.5 text-[11px] font-semibold text-forest-900">
                        {post.isAuthenticPhoto
                          ? isTe
                            ? 'నిజమైన ఛాయాచిత్రం'
                            : 'Authentic Photo'
                          : isTe
                            ? 'కళాత్మక చిత్రీకరణ'
                            : 'Artistic Visual'}
                      </span>
                      <p className="mt-2 text-sm font-medium text-ink-900">
                        {isTe ? post.caption?.te || post.caption?.en : post.caption?.en}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-ink-600">
                        <span>{post.ownerName}</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            disabled={!isAuthenticated}
                            onClick={() => likeMut.mutate(post.id)}
                            className="inline-flex items-center gap-1 hover:text-terracotta-700 disabled:opacity-50"
                          >
                            <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{post.likesCount}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActivePost(post)}
                            className="inline-flex items-center gap-1 hover:text-forest-900"
                          >
                            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{post.commentsCount}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Albums Tab */}
        {tab === 'albums' && (
          <div className="space-y-6">
            {isAuthenticated && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  createAlbumMut.mutate({
                    title: { en: albumTitleEn.trim(), te: albumTitleTe.trim() },
                    category: 'village_memories',
                    privacy: 'public',
                  });
                }}
                className="flex flex-wrap items-end gap-3 rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
              >
                <div className="min-w-[180px] flex-1">
                  <label className="block text-xs font-semibold text-ink-700">
                    {isTe ? 'ఆల్బమ్ పేరు (English)' : 'Album Title (English)'}
                  </label>
                  <input
                    value={albumTitleEn}
                    onChange={(e) => setAlbumTitleEn(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="min-w-[180px] flex-1">
                  <label className="block text-xs font-semibold text-ink-700">
                    {isTe ? 'ఆల్బమ్ పేరు (తెలుగు)' : 'Album Title (Telugu)'}
                  </label>
                  <input
                    value={albumTitleTe}
                    onChange={(e) => setAlbumTitleTe(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={createAlbumMut.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-forest-900 px-4 py-2 text-sm font-semibold text-ivory-50"
                >
                  <FolderPlus className="h-4 w-4" aria-hidden="true" />
                  <span>{isTe ? 'ఆల్బమ్ సృష్టించు' : 'Create Album'}</span>
                </button>
              </form>
            )}

            {albums.length === 0 ? (
              <p className="rounded-2xl border border-sand-200 bg-surface p-8 text-center text-sm text-ink-600">
                {isTe ? 'ఇంకా పబ్లిక్ ఆల్బమ్‌లు లేవు.' : 'No public community albums yet.'}
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {albums.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-2xl border border-sand-200 bg-surface p-5 shadow-soft"
                  >
                    <h3 className="font-bold text-forest-900">
                      {isTe ? a.title?.te || a.title?.en : a.title?.en}
                    </h3>
                    <p className="mt-1 text-xs text-ink-500">{a.category.replace(/_/g, ' ')}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Share Memory Tab */}
        {tab === 'share' && (
          <div className="max-w-2xl rounded-2xl border border-sand-200 bg-surface p-6 shadow-card">
            {!isAuthenticated ? (
              <div className="text-center">
                <p className="text-sm text-ink-700">
                  {isTe
                    ? 'మీ ఫోటోలు లేదా వీడియోలు పంచుకోవడానికి ముందుగా సైన్ ఇన్ చేయండి.'
                    : 'Please sign in to submit community photos or videos.'}
                </p>
                <Link
                  to="/login"
                  className="mt-4 inline-flex rounded-xl bg-forest-900 px-5 py-2.5 text-sm font-semibold text-ivory-50"
                >
                  {isTe ? 'సైన్ ఇన్' : 'Sign In'}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleCreatePost} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink-700">
                      {isTe ? 'మీడియా రకం' : 'Media Type'}
                    </label>
                    <select
                      value={mediaType}
                      onChange={(e) => setMediaType(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                    >
                      <option value="image">
                        {isTe ? 'ఫోటో (JPEG/PNG/WebP)' : 'Photo (JPEG/PNG/WebP)'}
                      </option>
                      <option value="video">{isTe ? 'వీడియో (MP4/WebM)' : 'Video (MP4/WebM)'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-700">
                      {isTe ? 'వర్గం' : 'Category'}
                    </label>
                    <select
                      value={postCat}
                      onChange={(e) => setPostCat(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                    >
                      {CATEGORIES.filter((c) => c.key !== 'all').map((c) => (
                        <option key={c.key} value={c.key}>
                          {isTe ? c.te : c.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-700">
                    {isTe ? 'సురక్షిత HTTPS మీడియా URL' : 'Verified HTTPS Media URL'}
                  </label>
                  <input
                    required
                    type="url"
                    placeholder="https://res.cloudinary.com/..."
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink-700">
                      {isTe ? 'వివరణ (తెలుగు)' : 'Caption (Telugu)'}
                    </label>
                    <textarea
                      rows={2}
                      value={captionTe}
                      onChange={(e) => setCaptionTe(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-700">
                      {isTe ? 'వివరణ (English)' : 'Caption (English)'}
                    </label>
                    <textarea
                      rows={2}
                      value={captionEn}
                      onChange={(e) => setCaptionEn(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-ink-700">
                      {isTe ? 'గోప్యత' : 'Privacy'}
                    </label>
                    <select
                      value={privacy}
                      onChange={(e) => setPrivacy(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                    >
                      <option value="public">{isTe ? 'పబ్లిక్ (అందరూ)' : 'Public'}</option>
                      <option value="citizens_only">
                        {isTe ? 'సభ్యులకు మాత్రమే' : 'Signed-in Members Only'}
                      </option>
                      <option value="private">
                        {isTe ? 'ప్రైవేట్ (నాకు మాత్రమే)' : 'Private (Only Me)'}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-ink-700">
                      {isTe ? 'ఫోటోగ్రాఫర్ / క్రెడిట్' : 'Attribution / Credit'}
                    </label>
                    <input
                      value={attribution}
                      onChange={(e) => setAttribution(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-sand-200 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                {/* Mandatory Consent & Child Protection Safeguards */}
                <div className="space-y-2 rounded-xl border border-sand-200 bg-ivory-50 p-4 text-xs text-ink-800">
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={isAuthenticPhoto}
                      onChange={(e) => setIsAuthenticPhoto(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      {isTe
                        ? 'ఇది నిజమైన ఛాయాచిత్రం/వీడియో (AI రూపొందించిన చిత్రం కాదు).'
                        : 'This is an authentic photograph/video (uncheck for artistic/AI visualization).'}
                    </span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      required
                      checked={rightsConfirmed}
                      onChange={(e) => setRightsConfirmed(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      {isTe
                        ? 'దీనిని ప్రచురించడానికి నాకు చట్టపరమైన హక్కులు ఉన్నాయి.*'
                        : 'I confirm I hold the rights to share this media.*'}
                    </span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      required
                      checked={peopleConsent}
                      onChange={(e) => setPeopleConsent(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      {isTe
                        ? 'కనిపించే వ్యక్తులందరి సమ్మతి తీసుకున్నాను.*'
                        : 'I have consent from all identifiable individuals pictured.*'}
                    </span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={involvesMinors}
                      onChange={(e) => setInvolvesMinors(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      {isTe
                        ? 'ఇందులో పిల్లలు (18 ఏళ్ల లోపు వారు) ఉన్నారు.'
                        : 'This media includes minors (under 18).'}
                    </span>
                  </label>
                  {involvesMinors && (
                    <label className="flex items-start gap-2 pl-5 font-semibold text-terracotta-700">
                      <input
                        type="checkbox"
                        required
                        checked={guardianConsent}
                        onChange={(e) => setGuardianConsent(e.target.checked)}
                        className="mt-0.5"
                      />
                      <span>
                        {isTe
                          ? 'తల్లిదండ్రులు / సంరక్షకుల రాతపూర్వక సమ్మతి ఉంది.*'
                          : 'Parent or legal guardian consent has been obtained.*'}
                      </span>
                    </label>
                  )}
                  <label className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={exifStripped}
                      onChange={(e) => setExifStripped(e.target.checked)}
                      className="mt-0.5"
                    />
                    <span>
                      {isTe
                        ? 'ప్రైవేట్ GPS లొకేషన్ మెటాడేటా తొలగించబడింది.'
                        : 'Private EXIF GPS metadata has been stripped where applicable.'}
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={createPostMut.isPending}
                  className="inline-flex items-center gap-2 rounded-xl bg-terracotta-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-terracotta-700 disabled:opacity-60"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  <span>{isTe ? 'సమీక్ష కోసం సమర్పించు' : 'Submit for Moderation'}</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* My Submissions Tab */}
        {tab === 'mine' && (
          <div>
            {!isAuthenticated ? (
              <p className="text-sm text-ink-600">
                {isTe ? 'దయచేసి సైన్ ఇన్ చేయండి.' : 'Sign in to manage your submissions.'}
              </p>
            ) : myPosts.length === 0 ? (
              <p className="rounded-2xl border border-sand-200 bg-surface p-8 text-center text-sm text-ink-600">
                {isTe ? 'మీరు ఇంకా ఏమీ సమర్పించలేదు.' : 'You have not submitted any media yet.'}
              </p>
            ) : (
              <div className="space-y-3">
                {myPosts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand-200 bg-surface p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-forest-900">
                        {p.caption?.en || p.caption?.te}
                      </p>
                      <p className="text-xs text-ink-600">
                        {p.moderationStatus} · {p.privacy}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={p.privacy}
                        onChange={(e) =>
                          privacyMut.mutate({ id: p.id, nextPrivacy: e.target.value })
                        }
                        className="rounded-lg border border-sand-200 px-2 py-1 text-xs"
                      >
                        <option value="public">Public</option>
                        <option value="citizens_only">Members</option>
                        <option value="private">Private</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteMut.mutate(p.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-status-danger/40 px-3 py-1 text-xs font-semibold text-status-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isTe ? 'తొలగించు' : 'Delete'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[1250] flex items-center justify-center bg-forest-950/92 p-4 text-ivory-50"
        >
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-gold-100/25 bg-forest-950 p-5">
            <button
              type="button"
              onClick={() => {
                setActivePost(null);
                setShowReportBox(false);
              }}
              aria-label="Close"
              className="absolute top-4 right-4 rounded-full bg-forest-800 p-2 text-ivory-50 hover:bg-forest-700"
            >
              <X className="h-4 w-4" />
            </button>

            {activePost.mediaType === 'image' ? (
              <img
                src={activePost.mediaUrl}
                alt={activePost.caption?.en || activePost.caption?.te}
                className="mx-auto max-h-[55vh] rounded-xl object-contain"
              />
            ) : (
              <video
                src={activePost.mediaUrl}
                controls
                preload="metadata"
                className="mx-auto max-h-[55vh] w-full rounded-xl bg-black"
              />
            )}

            <p className="mt-4 text-sm font-semibold text-white">
              {isTe ? activePost.caption?.te || activePost.caption?.en : activePost.caption?.en}
            </p>
            <p className="mt-1 text-xs text-ivory-50/70">
              {activePost.attribution || activePost.ownerName}
            </p>

            {/* Comments & Report */}
            <div className="mt-5 border-t border-forest-800 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gold-100">
                  {isTe ? 'వ్యాఖ్యలు' : 'Comments'} ({commentsQ.data?.items?.length || 0})
                </h3>
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => setShowReportBox((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs text-terracotta-100 hover:underline"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isTe ? 'నివేదించు' : 'Report'}</span>
                  </button>
                )}
              </div>

              {showReportBox && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-forest-900 p-3">
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="rounded-lg bg-forest-950 px-3 py-1.5 text-xs text-ivory-50"
                  >
                    <option value="inappropriate">Inappropriate</option>
                    <option value="privacy_violation">Privacy Violation</option>
                    <option value="minor_safety">Minor Safety</option>
                    <option value="copyright">Copyright</option>
                    <option value="misinformation">Misinformation</option>
                    <option value="harassment">Harassment</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => reportMut.mutate({ id: activePost.id, reason: reportReason })}
                    className="rounded-lg bg-terracotta-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    {isTe ? 'పంపండి' : 'Submit Report'}
                  </button>
                </div>
              )}

              <div className="mt-3 space-y-2">
                {(commentsQ.data?.items || []).map((c) => (
                  <div key={c.id} className="rounded-lg bg-forest-900/70 px-3 py-2 text-xs">
                    <span className="font-semibold text-gold-100">{c.ownerName}: </span>
                    <span className="text-ivory-50/90">{c.body}</span>
                  </div>
                ))}
              </div>

              {isAuthenticated && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!commentText.trim()) return;
                    commentMut.mutate({ id: activePost.id, body: commentText.trim() });
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder={isTe ? 'వ్యాఖ్య రాయండి...' : 'Write a respectful comment...'}
                    className="flex-1 rounded-lg bg-forest-900 px-3 py-2 text-xs text-white placeholder:text-ivory-50/50"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-gold-100 px-4 py-2 text-xs font-bold text-forest-950"
                  >
                    {isTe ? 'పంపు' : 'Post'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
