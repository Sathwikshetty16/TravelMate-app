import React, { useState, useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { X, Copy, Share2, Facebook, Twitter, Check, AlertCircle } from 'lucide-react';

const ShareModal = ({ journey, onClose, user }) => {
  const [shareLink, setShareLink] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    generateShareLink();
  }, []);

  const generateShareLink = async () => {
    setIsGenerating(true);
    setError('');
    
    try {
      const response = await fetch(`/api/journeys/${journey.id}/share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `userId=${user.id}`,
        credentials: 'include'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate share link');
      }

      const data = await response.json();
      const fullShareLink = `${window.location.origin}/shared/${data.shareToken}`;
      setShareLink(fullShareLink);
    } catch (err) {
      console.error('Error generating share link:', err);
      setError(err.message || 'Failed to generate share link. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (!shareLink) return;
    
    try {
      await navigator.clipboard.writeText(shareLink);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    } catch (err) {
      // Fallback for older browsers
      const input = document.createElement('input');
      input.value = shareLink;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
    }
  };

  const shareToFacebook = () => {
    if (!shareLink) return;
    const url = encodeURIComponent(shareLink);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank', 'width=600,height=400');
  };

  const shareToTwitter = () => {
    if (!shareLink) return;
    const url = encodeURIComponent(shareLink);
    const text = encodeURIComponent(`Check out this amazing journey: ${journey.title}!`);
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank', 'width=600,height=400');
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={handleOverlayClick}
    >
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-orange-500" />
            Share This Journey
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <h3 className="font-semibold text-slate-800 mb-1">{journey.title}</h3>
            <p className="text-sm text-slate-600">Share this journey with your friends and family</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm text-red-800 font-medium">Failed to generate share link</p>
                <p className="text-xs text-red-600 mt-1">{error}</p>
              </div>
            </div>
          )}
          
          {/* Share Link Display */}
          <div className="space-y-2">
            <Label htmlFor="shareLink" className="text-sm font-medium text-slate-700">
              Shareable Link
            </Label>
            <div className="flex">
              <Input
                id="shareLink"
                value={isGenerating ? 'Generating link...' : shareLink || 'Error generating link'}
                readOnly
                className="flex-1 rounded-r-none bg-slate-50 text-slate-600 text-sm"
                disabled={isGenerating || !shareLink}
              />
              <Button
                onClick={copyToClipboard}
                disabled={isGenerating || !shareLink}
                className="rounded-l-none bg-orange-500 hover:bg-orange-600"
                size="sm"
              >
                {copySuccess ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            {shareLink && (
              <p className="text-xs text-slate-500">Link expires in 30 days</p>
            )}
            {copySuccess && (
              <p className="text-xs text-green-600">Link copied to clipboard!</p>
            )}
          </div>
          
          {/* Social Share Options */}
          {shareLink && (
            <div className="space-y-3">
              <Label className="text-sm font-medium text-slate-700">Share on social media</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={shareToFacebook}
                  className="flex items-center justify-center gap-2 hover:bg-blue-50"
                >
                  <Facebook className="w-4 h-4 text-blue-600" />
                  <span className="text-sm">Facebook</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={shareToTwitter}
                  className="flex items-center justify-center gap-2 hover:bg-blue-50"
                >
                  <Twitter className="w-4 h-4 text-blue-400" />
                  <span className="text-sm">Twitter</span>
                </Button>
              </div>
            </div>
          )}

          {error && (
            <div className="text-center">
              <Button
                onClick={generateShareLink}
                variant="outline"
                size="sm"
                disabled={isGenerating}
              >
                {isGenerating ? 'Generating...' : 'Try Again'}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ShareModal;