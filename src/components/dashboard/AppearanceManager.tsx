'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ColorPickerDialog } from './ColorPickerDialog'
import { GradientPickerDialog } from './GradientPickerDialog'
import { ImageCropDialog } from './ImageCropDialog'
import { ProfileInfoSection } from './ProfileInfoSection'
import { SocialLinksSection } from './SocialLinksSection'
import { ThemesGallery } from './ThemesGallery'
import { BackgroundConfigSection } from './BackgroundConfigSection'
import { AnimationConfigSection } from './AnimationConfigSection'
import { ButtonFontSection } from './ButtonFontSection'
import { AdvancedAppearanceSection } from './AdvancedAppearanceSection'
import { BrandingSection } from './BrandingSection'
import { useAppearanceState } from '@/lib/hooks/useAppearanceState'
import { Loader2, Undo2, Redo2 } from 'lucide-react'
import { usePreviewStore } from '@/lib/preview-store'
import type { Profile, Theme } from '@/types'

export function AppearanceManager({
  profile,
  initialThemes = [],
  initialThemesError = null,
}: {
  profile: Profile | null
  initialThemes?: Theme[]
  initialThemesError?: string | null
}) {
  const {
    infoLoading, appLoading, opacity, setOpacity,
    buttonShape, setButtonShape, buttonStyle, setButtonStyle,
    fontFamily, setFontFamily, bgColor, setBgColor, bgType, setBgType,
    fullName, setFullName, bio, setBio,
    isColorPickerOpen, setIsColorPickerOpen,
    isGradientPickerOpen, setIsGradientPickerOpen,
    socialLinks, socialLoading,
    bgImageUrl, avatarUrl, setAvatarUrl,
    selectedImage, isCropOpen, setIsCropOpen, cropType, setCropType,
    username, setUsername, usernameStatus,
    textColor, setTextColor, socialStyle, setSocialStyle,
    profileAlign, setProfileAlign, avatarShape, setAvatarShape,
    bannerUrl, setBannerUrl, linkSpacing, setLinkSpacing,
    avatarSize, setAvatarSize, bgVideoUrl, setBgVideoUrl,
    isTextColorPickerOpen, setIsTextColorPickerOpen,
    themeStyle, setThemeStyle, buttonHoverEffect, setButtonHoverEffect,
    layoutType, setLayoutType, bgAnimation, setBgAnimation,
    bgAnimationConfig,
    avatarFrame, setAvatarFrame, avatarFrameConfig, setAvatarFrameConfig,
    socialPlacement, setSocialPlacement, themeLock, setThemeLock,
    glassBlur, setGlassBlur, glassOpacity, setGlassOpacity,
    bannerInputRef, fileInputRef, avatarInputRef,
    hostPrefix, themes, themesLoading, themesError, retryFetchThemes,
    showBranding, setShowBranding, brandingLoading,
    activePreviewTheme, saveThemeDirectly,
    isDirty, isSavingAll, resetChanges, handleSaveAll,
    updateBgConfig, handleSelectTheme, onBrandingSubmit,
    handleFileChange, handleCropComplete,
    handleSocialChange, onSocialSubmit, onInfoSubmit, onAppSubmit,
  } = useAppearanceState(profile, initialThemes, initialThemesError)

  const undo = usePreviewStore((s) => s.undo)
  const redo = usePreviewStore((s) => s.redo)
  const historyIndex = usePreviewStore((s) => s.historyIndex)
  const history = usePreviewStore((s) => s.history)

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={undo}
          disabled={historyIndex < 0}
          aria-label="Undo preview change"
          className="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-600 text-zinc-200 hover:text-white hover:border-zinc-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Undo2 className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={redo}
          disabled={historyIndex >= history.length - 1}
          aria-label="Redo preview change"
          className="w-11 h-11 inline-flex items-center justify-center rounded-xl bg-zinc-900 border border-zinc-600 text-zinc-200 hover:text-white hover:border-zinc-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <Redo2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Profile Information */}
      <ProfileInfoSection
        formKey={`info-${profile?.updated_at || 'initial'}`}
        avatarUrl={avatarUrl}
        setAvatarUrl={setAvatarUrl}
        avatarInputRef={avatarInputRef}
        handleFileChange={handleFileChange}
        hostPrefix={hostPrefix}
        username={username}
        setUsername={setUsername}
        usernameStatus={usernameStatus}
        fullName={fullName}
        setFullName={setFullName}
        bio={bio}
        setBio={setBio}
        infoLoading={infoLoading}
        onInfoSubmit={onInfoSubmit}
      />

      {/* Social Links */}
      <SocialLinksSection
        socialLinks={socialLinks}
        handleSocialChange={handleSocialChange}
        socialLoading={socialLoading}
        onSocialSubmit={onSocialSubmit}
      />

      {/* Preset Themes Gallery */}
      <ThemesGallery
        themes={themes}
        themesLoading={themesLoading}
        themesError={themesError}
        onRetryThemes={retryFetchThemes}
        bgType={bgType}
        bgColor={bgColor}
        buttonShape={buttonShape}
        buttonStyle={buttonStyle}
        fontFamily={fontFamily}
        activePreviewTheme={activePreviewTheme}
        appLoading={appLoading}
        handleSelectTheme={handleSelectTheme}
        onSaveThemeDirectly={saveThemeDirectly}
      />

      {/* Appearance Configuration */}
      <Card className="rounded-xl border-zinc-700 bg-zinc-950 shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-heading text-white font-bold">Backgrounds & Styling</CardTitle>
          <CardDescription className="text-zinc-300 text-sm">Customize the background, buttons, and typography of your Branch.</CardDescription>
        </CardHeader>
        <CardContent>
          <form key={`app-${profile?.updated_at || 'initial'}`} action={onAppSubmit} className="space-y-6">
            <BackgroundConfigSection
              bgType={bgType} setBgType={setBgType} bgColor={bgColor} setBgColor={setBgColor}
              bgImageUrl={bgImageUrl} bgVideoUrl={bgVideoUrl} setBgVideoUrl={setBgVideoUrl}
              opacity={opacity} setOpacity={setOpacity} fileInputRef={fileInputRef}
              handleFileChange={handleFileChange} setIsColorPickerOpen={setIsColorPickerOpen}
              setIsGradientPickerOpen={setIsGradientPickerOpen}
            />
            <AnimationConfigSection
              bgAnimation={bgAnimation} setBgAnimation={setBgAnimation}
              bgAnimationConfig={bgAnimationConfig} updateBgConfig={updateBgConfig}
            />
            <ButtonFontSection
              buttonShape={buttonShape} setButtonShape={setButtonShape}
              buttonStyle={buttonStyle} setButtonStyle={setButtonStyle}
              themeStyle={themeStyle} setThemeStyle={setThemeStyle}
              themeLock={themeLock} setThemeLock={setThemeLock}
              buttonHoverEffect={buttonHoverEffect} setButtonHoverEffect={setButtonHoverEffect}
              fontFamily={fontFamily} setFontFamily={setFontFamily}
              glassBlur={glassBlur} setGlassBlur={setGlassBlur}
              glassOpacity={glassOpacity} setGlassOpacity={setGlassOpacity}
            />
            <AdvancedAppearanceSection
              bannerUrl={bannerUrl} setBannerUrl={setBannerUrl}
              bannerInputRef={bannerInputRef} handleFileChange={handleFileChange}
              setCropType={setCropType} profileAlign={profileAlign} setProfileAlign={setProfileAlign}
              layoutType={layoutType} setLayoutType={setLayoutType}
              avatarShape={avatarShape} setAvatarShape={setAvatarShape}
              avatarFrame={avatarFrame} setAvatarFrame={setAvatarFrame}
              avatarFrameConfig={avatarFrameConfig as Record<string, string | undefined>}
              setAvatarFrameConfig={setAvatarFrameConfig as (val: Record<string, string | undefined>) => void}
              avatarSize={avatarSize} setAvatarSize={setAvatarSize}
              linkSpacing={linkSpacing} setLinkSpacing={setLinkSpacing}
              textColor={textColor} setTextColor={setTextColor}
              setIsTextColorPickerOpen={setIsTextColorPickerOpen}
              socialStyle={socialStyle} setSocialStyle={setSocialStyle}
              socialPlacement={socialPlacement} setSocialPlacement={setSocialPlacement}
            />
            <Button
              type="submit"
              disabled={appLoading}
              className="rounded-xl bg-white hover:bg-zinc-100 text-zinc-950 border border-white font-bold h-11 px-6 text-sm focus-visible:ring-2 focus-visible:ring-emerald-400 cursor-pointer"
            >
              {appLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save Appearance'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Branding Settings */}
      <BrandingSection
        showBranding={showBranding}
        setShowBranding={setShowBranding}
        brandingLoading={brandingLoading}
        onBrandingSubmit={onBrandingSubmit}
      />

      <ColorPickerDialog
        isOpen={isColorPickerOpen}
        onClose={() => setIsColorPickerOpen(false)}
        initialColor={bgColor}
        onSelectColor={(color) => { setBgColor(color); setBgType('solid') }}
      />
      <GradientPickerDialog
        isOpen={isGradientPickerOpen}
        onClose={() => setIsGradientPickerOpen(false)}
        initialGradient={bgColor}
        onSelectGradient={(gradient) => { setBgColor(gradient); setBgType('gradient') }}
      />
      <ColorPickerDialog
        isOpen={isTextColorPickerOpen}
        onClose={() => setIsTextColorPickerOpen(false)}
        initialColor={textColor}
        onSelectColor={(color) => setTextColor(color)}
      />
      {selectedImage && (
        <ImageCropDialog
          isOpen={isCropOpen}
          onClose={() => setIsCropOpen(false)}
          imageUrl={selectedImage}
          onCropComplete={handleCropComplete}
          cropShape={cropType === 'avatar' ? 'circle' : 'rect'}
        />
      )}

      {/* Floating Save Bar (positioned above mobile bottom nav) */}
      {isDirty && (
        <div
          role="region"
          aria-label="Unsaved changes bar"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-zinc-900 border border-zinc-500 text-white px-4 py-3 rounded-2xl shadow-2xl flex flex-wrap items-center justify-between gap-3 max-w-[94vw] w-auto"
        >
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold text-zinc-100 whitespace-nowrap">Unsaved changes</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={resetChanges}
              disabled={isSavingAll}
              className="text-zinc-200 hover:text-white bg-zinc-950 border-zinc-500 hover:bg-zinc-800 text-sm font-semibold rounded-xl h-11 px-4 cursor-pointer focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              Discard
            </Button>
            <Button
              type="button"
              onClick={handleSaveAll}
              disabled={isSavingAll}
              className="bg-white hover:bg-zinc-100 text-zinc-950 font-bold text-sm rounded-xl h-11 px-4 cursor-pointer flex items-center gap-2 focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              {isSavingAll && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>Save All Changes</span>
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
