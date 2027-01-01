# SPDX-License-Identifier: AGPL-3.0-or-later
# Sona Game Shows. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps, nodejs }:

stdenv.mkDerivation {
  pname = "sona-game-shows";
  version = "1.3.0";
  src = lib.cleanSource ./.;
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection nodejs ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  doCheck = true;
  checkPhase = ''
    runHook preCheck
    node tests/test_shows.js
    runHook postCheck
  '';
  installPhase = ''
    runHook preInstall
    d=$out/share/sona-game-shows
    mkdir -p $d/www $d/linux $out/bin
    cp www/sounds.js www/board.js www/board2.js www/surveys.js www/climb.js www/school.js www/prices.js www/spelling.js www/highland.js www/more.js www/more2.js www/facts.js www/levels.js www/shows.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/sona-game-shows <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-game-shows
    install -Dm644 data/org.sona.GameShows.desktop $out/share/applications/org.sona.GameShows.desktop
    install -Dm644 data/org.sona.GameShows.svg $out/share/icons/hicolor/scalable/apps/org.sona.GameShows.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]})
  '';
  meta = {
    description = "Sona Game Shows: eight game shows and eight pricing mini games for blind and sighted players";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-game-shows";
    platforms = lib.platforms.linux;
  };
}
