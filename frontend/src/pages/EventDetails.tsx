import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventService } from '../services/eventService';
import { Event, Registration } from '../types';
import { 
  Calendar, MapPin, Clock, Bookmark, ShieldAlert, AlertCircle, 
  ChevronRight, Award, Send, Star, QrCode, CheckCircle2
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

const EventDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const eventId = Number(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Feedback Form State
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [eventPassed, setEventPassed] = useState(false);

  const loadEvent = async () => {
    try {
      const details = await eventService.getEventById(eventId);
      setEvent(details);
      
      // If user has already submitted feedback, mark it
      if (details.attendanceStatus === 'PRESENT') {
        const regs = await eventService.getEventRegistrations(eventId);
        const myReg = regs.find(r => r.userId === user?.id);
        if (myReg && myReg.feedbackRating) {
          setFeedbackSubmitted(true);
          setFeedbackRating(myReg.feedbackRating);
          setFeedbackComment(myReg.feedbackComment || '');
        }
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch event details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [eventId, user]);

  // Countdown Logic
  useEffect(() => {
    if (!event) return;
    const target = new Date(`${event.date}T${event.time}`);
    
    const interval = setInterval(() => {
      const difference = target.getTime() - new Date().getTime();
      
      if (difference <= 0) {
        setEventPassed(true);
        clearInterval(interval);
      } else {
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const m = Math.floor((difference / 1000 / 60) % 60);
        const s = Math.floor((difference / 1000) % 60);
        setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [event]);

  const handleRegister = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      await eventService.registerForEvent(eventId);
      loadEvent();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleCancelRegistration = async () => {
    try {
      await eventService.cancelRegistration(eventId);
      loadEvent();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Action failed');
    }
  };

  const handleBookmarkToggle = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!event) return;
    try {
      if (event.bookmarked) {
        await eventService.unbookmarkEvent(eventId);
      } else {
        await eventService.bookmarkEvent(eventId);
      }
      loadEvent();
    } catch (err) {
      setError('Bookmark action failed');
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await eventService.submitFeedback(eventId, feedbackRating, feedbackComment);
      setFeedbackSubmitted(true);
      loadEvent();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Feedback submission failed');
    }
  };

  // Certificate PNG Generator using HTML Canvas
  const downloadCertificate = () => {
    if (!event || !user) return;
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background Gradient (Dark Navy Premium Vibe)
    const grad = ctx.createLinearGradient(0, 0, 800, 600);
    grad.addColorStop(0, '#0f172a'); // slate 900
    grad.addColorStop(1, '#1e1b4b'); // indigo 950
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 600);

    // Gold Outer Borders
    ctx.strokeStyle = '#f59e0b'; // Gold
    ctx.lineWidth = 10;
    ctx.strokeRect(25, 25, 750, 550);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(40, 40, 720, 520);

    // Title Header
    ctx.fillStyle = '#fbbf24'; // Amber
    ctx.font = 'bold 36px serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAMPUS CONNECT NETWORK', 400, 130);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'italic 16px sans-serif';
    ctx.fillText('CERTIFICATE OF PARTICIPATION', 400, 175);

    // Presenting statement
    ctx.fillStyle = '#94a3b8'; // Slate 400
    ctx.font = '18px sans-serif';
    ctx.fillText('This is proudly awarded to', 400, 240);

    // Student Name
    ctx.fillStyle = '#818cf8'; // Indigo 400
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(user.name, 400, 300);

    // Department/Roll
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Roll No: ${user.rollNumber}  •  Department: ${user.department}`, 400, 340);

    // Purpose Statement
    ctx.fillStyle = '#e2e8f0'; // Slate 200
    ctx.font = '18px sans-serif';
    ctx.fillText('for successful participation in the university event', 400, 395);

    // Event title
    ctx.fillStyle = '#38bdf8'; // Sky 400
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(`"${event.name}"`, 400, 440);

    // Date/Conducting
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px sans-serif';
    ctx.fillText(`conducted by ${event.conductingClubName} on ${event.date}`, 400, 480);

    // Signature Line
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(280, 530);
    ctx.lineTo(520, 530);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = 'italic 13px sans-serif';
    ctx.fillText('Verified Faculty Coordinator Seal', 400, 550);

    // Download action
    const link = document.createElement('a');
    link.download = `${event.name.replace(/\s+/g, '_')}_Certificate.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-dark-bg flex items-center justify-center p-4">
        <div className="text-center text-gray-500">Event details not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-bg p-4 sm:p-6 lg:p-8 transition-colors duration-200">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Banner Card */}
        <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-3xl overflow-hidden shadow-sm relative">
          <img src={event.bannerUrl} alt={event.name} className="w-full h-64 sm:h-80 object-cover" />
          
          <button 
            onClick={handleBookmarkToggle}
            className="absolute top-4 right-4 p-3 bg-black/40 backdrop-blur-md hover:bg-black/60 rounded-full text-white transition border border-white/10"
          >
            <Bookmark className={`w-5 h-5 ${event.bookmarked ? 'fill-current text-indigo-400' : ''}`} />
          </button>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 rounded-2xl flex items-start space-x-2 text-rose-600 dark:text-rose-400 text-sm">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Dynamic Split Grid: Main details vs Ticket/Timer Widget */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Content Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="space-y-3">
              <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-900/30">
                {event.categoryName}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">{event.name}</h1>
              <p className="text-xs text-gray-400">Scheduled by <Link to={`/clubs/${event.conductingClubId}`} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">{event.conductingClubName}</Link></p>
            </div>

            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              <h3 className="font-extrabold text-gray-900 dark:text-white text-base">About the Event</h3>
              <p className="whitespace-pre-line">{event.description}</p>
            </div>

            {/* Coordinates Card */}
            <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl p-5 grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 text-xs">
                <Calendar className="w-5 h-5 text-indigo-500" />
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">Date</p>
                  <p className="text-gray-500">{event.date}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <Clock className="w-5 h-5 text-indigo-500" />
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">Time</p>
                  <p className="text-gray-500">{event.time}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 text-xs col-span-2">
                <MapPin className="w-5 h-5 text-indigo-500" />
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">Venue Location</p>
                  <p className="text-gray-500">{event.venue}</p>
                </div>
              </div>
            </div>

            {/* Attendance & Certificates */}
            {event.attendanceStatus === 'PRESENT' && (
              <div className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3 text-xs">
                  <Award className="w-8 h-8 text-emerald-500" />
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white">Participation Certificate Available</h4>
                    <p className="text-gray-500">Your attendance is verified. Click to download your credential.</p>
                  </div>
                </div>
                <button 
                  onClick={downloadCertificate}
                  className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <Award className="w-4 h-4" /> Download Certificate
                </button>
              </div>
            )}

            {/* Feedback form if PRESENT */}
            {event.attendanceStatus === 'PRESENT' && (
              <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl p-5 space-y-4">
                <h3 className="font-bold text-gray-900 dark:text-white text-base">Submit Event Feedback</h3>
                
                {feedbackSubmitted ? (
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded-xl text-xs font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Feedback submitted successfully. Thank you!
                  </div>
                ) : (
                  <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-gray-500">Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button 
                          type="button" 
                          key={star} 
                          onClick={() => setFeedbackRating(star)}
                          className={`p-1 hover:scale-110 transition ${star <= feedbackRating ? 'text-amber-500' : 'text-gray-300'}`}
                        >
                          <Star className="w-5 h-5 fill-current" />
                        </button>
                      ))}
                    </div>

                    <textarea 
                      required 
                      placeholder="Share your thoughts on the speakers, venue, or topics covered..." 
                      value={feedbackComment} 
                      onChange={e => setFeedbackComment(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border/80 focus:border-indigo-500 rounded-xl px-4 py-2 text-xs text-gray-900 dark:text-white h-20"
                    />

                    <button 
                      type="submit" 
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Submit Review
                    </button>
                  </form>
                )}
              </div>
            )}

          </div>

          {/* Widget Column */}
          <div className="space-y-6">
            
            {/* Countdown timer widget */}
            {!eventPassed && (
              <div className="bg-indigo-900/10 border border-indigo-500/20 rounded-2xl p-5 text-center space-y-3">
                <span className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest">Event Starts In</span>
                
                <div className="grid grid-cols-4 gap-2 text-gray-900 dark:text-white">
                  <div>
                    <div className="text-2xl font-black">{timeLeft.days}</div>
                    <div className="text-[9px] text-gray-400 uppercase font-bold">Days</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black">{timeLeft.hours}</div>
                    <div className="text-[9px] text-gray-400 uppercase font-bold">Hrs</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black">{timeLeft.minutes}</div>
                    <div className="text-[9px] text-gray-400 uppercase font-bold">Mins</div>
                  </div>
                  <div>
                    <div className="text-2xl font-black">{timeLeft.seconds}</div>
                    <div className="text-[9px] text-gray-400 uppercase font-bold">Secs</div>
                  </div>
                </div>
              </div>
            )}

            {/* Registration ticket passes */}
            <div className="bg-white dark:bg-dark-card border border-gray-200/40 dark:border-dark-border rounded-2xl p-5 space-y-4 shadow-sm text-center">
              {event.registered ? (
                <div className="space-y-4">
                  <div className="inline-flex p-3 bg-emerald-500/10 text-emerald-500 rounded-full">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h4 className="font-extrabold text-gray-950 dark:text-white text-base">Registration Confirmed</h4>
                  <p className="text-xs text-gray-400">You are on the participant roster.</p>
                  
                  {event.qrCodeData && (
                    <div className="flex justify-center p-3 bg-white rounded-xl shadow-inner border border-gray-100 w-36 h-36 mx-auto">
                      <QRCodeSVG value={event.qrCodeData} size={120} />
                    </div>
                  )}

                  <button 
                    onClick={handleCancelRegistration}
                    className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 font-bold rounded-xl text-xs transition border border-rose-500/20"
                  >
                    Cancel Registration
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="inline-flex p-3 bg-indigo-500/10 text-indigo-500 rounded-full">
                    <Calendar className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-950 dark:text-white text-base">Register Pass</h4>
                    <p className="text-[10px] text-gray-400 mt-1">Deadline: {event.registrationDeadline}</p>
                  </div>
                  
                  <button 
                    onClick={handleRegister}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs shadow-md shadow-indigo-500/25 transition"
                  >
                    Register Now
                  </button>
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

export default EventDetails;
