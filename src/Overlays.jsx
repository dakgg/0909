import React, { useEffect, useRef } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatSchedule, getSchedule, sellerLabel } from './deal-model.mjs';
import { rewardAdds } from './favorite-data.mjs';
import { openExternal } from './platform';
import { Button, colors, Heading, Heart, Icon, Muted, Status, useContentInset } from './ui';

const supportEmail = 'igjg.official@gmail.com';
const dataDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function activateLink(url) {
  void openExternal(url).catch((error) => console.warn('공구모아 링크를 열 수 없어요.', error));
}

function DialogBar({ label, back, onClose, end, closeRef }) {
  return (
    <View style={styles.dialogBar}>
      <Pressable
        ref={closeRef}
        accessibilityRole="button"
        accessibilityLabel={back ? '뒤로' : '닫기'}
        onPress={onClose}
        style={styles.iconButton}
      >
        <Icon name={back ? 'back' : 'close'} color={colors.ink} />
      </Pressable>
      <Text style={styles.barTitle}>{label}</Text>
      {end ?? <View style={styles.iconButton} />}
    </View>
  );
}

function DataRow({ label, value, divider, meta = false }) {
  return (
    <View style={[styles.dataRow, divider && styles.dataDivider, meta && styles.metaRow]}>
      <Text style={[styles.dataLabel, meta && styles.metaLabel]}>{label}</Text>
      <Text style={styles.dataValue}>{value}</Text>
    </View>
  );
}

function Detail({ deal, seller, closeRef, now, favorites, onClose, onToggleDeal, onToggleSeller, feedback, insets }) {
  const schedule = getSchedule(deal, now);
  const instagramUrl = deal.instagramUrl || deal.sellerInstagramUrl;
  const sellerSaved = seller && favorites.sellers.some(({ id }) => id === seller.id);
  const instagramLabel = deal.instagramUrl ? '인스타그램 공구 게시물 보기 ↗'
    : `${deal.account ? '@' + deal.account : '셀러'} 인스타그램 보기 ↗`;
  const purchaseLabel = schedule.active ? '구매하러 가기 ↗'
    : schedule.upcoming ? '상품 미리 보기 ↗' : '상품 페이지 보기 ↗';
  const paddingHorizontal = useContentInset();
  return (
    <View style={[styles.detail, { maxHeight: insets.height, width: insets.width }]}>
      <DialogBar
        label="공구 상세"
        onClose={onClose}
        closeRef={closeRef}
        end={<Heart deal={deal} saved={favorites.ids.includes(deal.id)} onPress={() => onToggleDeal(deal)} disabled={!favorites.ready} />}
      />
      <ScrollView style={styles.bodyScroll} contentContainerStyle={[styles.content, { paddingHorizontal }]}>
        <Status schedule={schedule} />
        <Heading style={styles.detailTitle}>{deal.name}</Heading>
        <View style={styles.detailSeller}>
          <Muted style={styles.sellerName}>{sellerLabel(deal)}</Muted>
          {seller && (
            <Button
              label={sellerSaved ? '셀러 찜 해제' : '셀러 찜'}
              accessibilityLabel={`${seller.name} ${sellerSaved ? '셀러 찜 해제' : '셀러 찜'}`}
              onPress={() => onToggleSeller(seller)}
              selected={sellerSaved}
              disabled={!favorites.ready}
            />
          )}
        </View>
        <View style={styles.schedule}>
          <DataRow label="오픈" value={formatSchedule(deal.starts, deal.startsTime, true) || '일정 미정'} />
          <DataRow label="마감" value={formatSchedule(deal.ends, deal.endsTime, true) || '일정 미정'} divider />
        </View>
        {deal.purchaseUrl ? (
          <Button label={purchaseLabel} variant={schedule.active ? 'primary' : 'outline'} style={styles.action}
            onPress={() => activateLink(deal.purchaseUrl)} />
        ) : (
          <Muted style={styles.note}>상품 링크가 아직 등록되지 않았어요. 아래 인스타그램에서 구매 방법을 확인해 주세요.</Muted>
        )}
        {!!instagramUrl && <Button label={instagramLabel} variant="outline" style={styles.action} onPress={() => activateLink(instagramUrl)} />}
        {!!feedback && <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>}
      </ScrollView>
    </View>
  );
}

function DrawerLink({ label, description, onPress }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.drawerLink}>
      <View style={styles.drawerLinkText}>
        <Text style={styles.linkTitle}>{label}</Text>
        {description && <Muted>{description}</Muted>}
      </View>
      <Icon name="next" size={18} />
    </Pressable>
  );
}

function Menu({ page, meta, onPage, onClose, closeRef, insets }) {
  const service = page === 'service';
  return (
    <ScrollView style={[styles.drawer, { width: Math.min(330, insets.appWidth - 48), marginRight: insets.appRight }]}
      contentContainerStyle={[styles.drawerContent, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.drawerTitle}>
        <Heading>{service ? '서비스 정보' : '메뉴'}</Heading>
        <Button ref={closeRef} label={service ? '뒤로' : '닫기'} variant="text" onPress={onClose} />
      </View>
      {service ? (
        <>
          <DrawerLink label="개인정보 처리방침" description="찜 저장 방식과 개인정보 안내" onPress={() => onPage('privacy')} />
          <DrawerLink label="문의" description="운영팀 연락처와 공구 정보 수정 요청" onPress={() => onPage('support')} />
        </>
      ) : (
        <>
          <DrawerLink label="서비스 정보" onPress={() => onPage('service')} />
          <View style={styles.dataInfo}>
            <Heading level={3} style={styles.metaTitle}>데이터 정보</Heading>
            <View style={styles.metaBox}>
              <DataRow label="버전" value={meta?.hash.slice(0, 8) ?? '-'} meta />
              <DataRow label="기준 시각" value={meta ? dataDate.format(new Date(meta.date)) : '-'} divider meta />
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

function InfoGroup({ title, children }) {
  return (
    <View style={styles.infoGroup}>
      <Heading style={styles.infoHeading}>{title}</Heading>
      <Muted style={styles.infoCopy}>{children}</Muted>
    </View>
  );
}

function ServiceInfo({ page, onPage, onClose, closeRef, insets }) {
  const privacy = page === 'privacy';
  const paddingHorizontal = useContentInset();
  return (
    <View style={[styles.infoPage, { width: insets.appWidth, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <DialogBar label="서비스 정보" onClose={onClose} back closeRef={closeRef} />
      <ScrollView key={page} style={styles.bodyScroll} contentContainerStyle={[styles.content, { paddingHorizontal }]}>
        <Heading level={1}>{privacy ? '개인정보 처리방침' : '문의'}</Heading>
        {privacy ? (
          <>
            <InfoGroup title="찜 목록 저장">공구·셀러 찜 목록과 남은 추가 횟수는 사용 중인 브라우저나 앱에 저장됩니다. 사이트나 앱 데이터를 지우면 함께 삭제됩니다.</InfoGroup>
            <InfoGroup title="광고와 개인정보">광고 제공 과정의 데이터 처리 방식은 광고 도입 시 실제 설정에 맞춰 안내합니다.</InfoGroup>
            <InfoGroup title="개인정보 문의">개인정보 처리와 관련된 문의는 {supportEmail} 으로 보내 주세요.</InfoGroup>
            <Button label="문의 페이지 열기" onPress={() => onPage('support')} style={styles.action} />
          </>
        ) : (
          <>
            <InfoGroup title="공구 정보 정정·삭제 요청">공구의 주소와 수정이 필요한 내용을 알려주세요. 구매, 배송, 환불은 해당 판매처에 문의해 주세요.</InfoGroup>
            <InfoGroup title="개인정보 및 서비스 문의">개인정보 처리와 서비스 이용에 관한 문의는 아래 이메일로 보내 주세요.</InfoGroup>
            {Platform.OS === 'web' ? (
              <Text accessibilityRole="link" href={`mailto:${supportEmail}`} style={styles.email}>{supportEmail}</Text>
            ) : (
              <Button label={supportEmail} onPress={() => activateLink(`mailto:${supportEmail}`)} style={styles.action} />
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

function FavoriteLimit({ reward, onClose, closeRef, onReward, insets }) {
  const label = reward.type === 'seller' ? '셀러 찜 추가' : '찜 추가';
  const title = reward.available ? '광고를 보시겠어요?' : `${label} 횟수를 모두 썼어요`;
  return (
    <View style={[styles.modalCenter, StyleSheet.absoluteFill]}>
      <View style={[StyleSheet.absoluteFill, styles.dim]} />
      <ScrollView style={[styles.limit, { width: Math.min(insets.width, 350), maxHeight: insets.height }]}
        contentContainerStyle={styles.limitContent}>
        <Heading style={styles.limitTitle}>{title}</Heading>
        <Muted style={styles.limitCopy}>
          {reward.available ? `광고를 끝까지 보면 ${label} ${rewardAdds[reward.type]}회가 충전돼요.` : '현재 광고를 볼 수 없어요.'}
        </Muted>
        {!!reward.status && <Muted accessibilityLiveRegion="polite" style={styles.limitCopy}>{reward.status}</Muted>}
        <View style={styles.limitActions}>
          <Button ref={closeRef} label={reward.available ? '나중에' : '확인'} variant="outline" style={styles.limitButton}
            disabled={reward.busy} onPress={onClose} />
          {reward.available && <Button label="광고 보기" variant="primary" style={styles.limitButton} disabled={reward.busy} onPress={onReward} />}
        </View>
      </ScrollView>
    </View>
  );
}

export function Overlays({ deal, seller, page, reward, onClose, onPage, onReward, ...detail }) {
  const closeRef = useRef(null);
  const safeArea = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const appWidth = Math.min(430, width);
  const insets = {
    ...safeArea, appWidth,
    appRight: (width - appWidth) / 2,
    width: Math.min(420, width - Math.max(safeArea.left, 16) - Math.max(safeArea.right, 16)),
    height: height - Math.max(safeArea.top, 16) - Math.max(safeArea.bottom, 16),
  };
  const visible = Boolean(deal || page || reward);
  const drawer = page === 'menu' || page === 'service';
  const focusTarget = reward ? 'limit' : page ?? deal?.id;
  const centerOffset = (Math.max(safeArea.top, 16) - Math.max(safeArea.bottom, 16)) / 2;

  useEffect(() => {
    if (Platform.OS !== 'web' || !focusTarget) return undefined;
    const frame = requestAnimationFrame(() => closeRef.current?.focus?.());
    return () => cancelAnimationFrame(frame);
  }, [focusTarget]);

  if (!visible) return null;
  return (
    <Modal transparent visible onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.overlay} accessibilityViewIsModal>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          tabIndex={-1}
          style={[StyleSheet.absoluteFill, styles.dim]}
          onPress={!reward && (deal || drawer) ? onClose : undefined}
        />
        <View style={drawer ? styles.drawerLayer : [styles.modalCenter, deal && { marginTop: centerOffset * 2 }]}
          pointerEvents={reward ? 'none' : 'box-none'} aria-hidden={Boolean(reward)}
          importantForAccessibility={reward ? 'no-hide-descendants' : 'auto'}>
          {deal && <Detail {...detail} deal={deal} seller={seller} insets={insets} onClose={onClose} closeRef={reward ? undefined : closeRef} />}
          {drawer && <Menu page={page} meta={detail.meta} onPage={onPage} onClose={onClose} closeRef={closeRef} insets={insets} />}
          {page && !drawer && <ServiceInfo page={page} onPage={onPage} onClose={onClose} closeRef={closeRef} insets={insets} />}
        </View>
        {reward && <FavoriteLimit reward={reward} insets={insets} onClose={onClose} onReward={onReward} closeRef={closeRef} />}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1 },
  dim: { backgroundColor: '#172d2566' },
  modalCenter: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  drawerLayer: { flex: 1, alignItems: 'flex-end' },
  detail: { backgroundColor: colors.surface, borderRadius: 18, overflow: 'hidden', elevation: 10 },
  dialogBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 4, paddingBottom: 8 },
  barTitle: { flex: 1, textAlign: 'center', color: colors.ink, fontSize: 15, fontWeight: '700' },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  bodyScroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingTop: 4, paddingBottom: 28 },
  detailTitle: { marginTop: 10, marginBottom: 7, fontSize: 25 },
  detailSeller: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  sellerName: { flex: 1 },
  schedule: { marginVertical: 12, paddingHorizontal: 15, paddingVertical: 2, borderRadius: 13, backgroundColor: colors.soft },
  dataRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 13 },
  dataDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  dataLabel: { width: 60, color: colors.green, fontSize: 14, fontWeight: '700' },
  dataValue: { flex: 1, color: colors.ink, fontSize: 14 },
  action: { marginTop: 10, minHeight: 48, borderRadius: 12 },
  note: { marginTop: 10, paddingVertical: 11, paddingHorizontal: 13, borderRadius: 12, backgroundColor: colors.soft, lineHeight: 21 },
  feedback: { color: colors.green, marginTop: 10 },
  drawer: { flexGrow: 0, height: '100%', backgroundColor: colors.surface, borderLeftWidth: 1, borderColor: colors.line },
  drawerContent: { flexGrow: 1, paddingHorizontal: 16 },
  drawerTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  drawerLink: { marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 6, padding: 14,
    borderRadius: 12, borderWidth: 1, borderColor: colors.line },
  drawerLinkText: { flex: 1, gap: 4 },
  linkTitle: { color: colors.ink, fontWeight: '700', fontSize: 15 },
  dataInfo: { marginTop: 'auto', paddingTop: 24 },
  metaTitle: { marginBottom: 8, color: colors.muted, fontSize: 13 },
  metaBox: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, backgroundColor: colors.soft },
  metaRow: { paddingVertical: 7 },
  metaLabel: { width: 64, color: colors.muted, fontWeight: '400', fontSize: 13 },
  infoPage: { alignSelf: 'center', height: '100%', backgroundColor: colors.surface },
  infoGroup: { paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: colors.line },
  infoHeading: { marginBottom: 10, fontSize: 17 },
  infoCopy: { lineHeight: 24 },
  email: { marginTop: 10, padding: 14, textAlign: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.line,
    backgroundColor: colors.soft, color: colors.green, fontWeight: '700' },
  limit: { flexGrow: 0, borderRadius: 18, backgroundColor: colors.surface, elevation: 12 },
  limitContent: { padding: 22 },
  limitTitle: { fontSize: 21 },
  limitCopy: { marginTop: 10, lineHeight: 22 },
  limitActions: { flexDirection: 'row', gap: 10, marginTop: 18 },
  limitButton: { flex: 1 },
});
