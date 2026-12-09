import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { shareInvite, useReferralDashboard } from '@/lib/referral';
import { inviteLink } from '@/lib/referral-code';
import { formatPrice } from '@/lib/tasks';
import { colors, fonts } from '@/theme';

export default function ReferralsScreen() {
  const insets = useSafeAreaInsets();
  const { dashboard, failed, reload } = useReferralDashboard();
  const [copied, setCopied] = useState<'code' | 'link' | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(what: 'code' | 'link', text: string) {
    await Clipboard.setStringAsync(text);
    setCopied(what);
  }

  return (
    <View style={styles.screen}>
      <ScreenHeader title="Invite friends" fallback="/account" />
      {!dashboard ? (
        <View style={styles.center}>
          {failed ? (
            <>
              <Text style={styles.hint}>Your invite details couldn&apos;t be loaded.</Text>
              <Pressable accessibilityRole="button" onPress={reload} hitSlop={8}>
                <Text style={styles.link}>Try again</Text>
              </Pressable>
            </>
          ) : (
            <ActivityIndicator color={colors.primary} />
          )}
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.hero}>
              <View style={styles.heroIcon}>
                <Ionicons name="gift" size={28} color={colors.header} />
              </View>
              <Text style={styles.heroTitle}>Invite a friend, unlock a task for free!</Text>
              <Text style={styles.heroText}>
                Once your friend signs up and verifies their account, you&apos;ll receive one free
                contact credit. Use it to respond to a task without paying the usual contact fee.
              </Text>
            </View>

            {!dashboard.fully_verified && (
              <View style={styles.banner}>
                <Ionicons name="alert-circle" size={20} color={colors.price} />
                <View style={styles.bannerText}>
                  <Text style={styles.bannerTitle}>Verify your account to earn credits</Text>
                  <Text style={styles.hint}>
                    You can share your link now. Credits are added once both you and your friend
                    are verified.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push('/verify')}
                    hitSlop={8}
                  >
                    <Text style={styles.link}>Verify Account</Text>
                  </Pressable>
                </View>
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.label}>Your referral code</Text>
              <View style={styles.codeRow}>
                <Text style={styles.code} selectable>
                  {dashboard.referral_code}
                </Text>
                <CopyButton
                  copied={copied === 'code'}
                  label="Copy code"
                  onPress={() => copy('code', dashboard.referral_code)}
                />
              </View>
              <Text style={[styles.label, styles.linkLabel]}>Your invite link</Text>
              <View style={styles.linkRow}>
                <Text style={styles.inviteLink} numberOfLines={1} selectable>
                  {inviteLink(dashboard.referral_code)}
                </Text>
                <CopyButton
                  copied={copied === 'link'}
                  label="Copy link"
                  onPress={() => copy('link', inviteLink(dashboard.referral_code))}
                />
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.progressText}>
                {Math.min(dashboard.earned_this_month, dashboard.monthly_earn_limit)} of{' '}
                {dashboard.monthly_earn_limit} free credits earned this month
              </Text>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${dashboard.monthly_earn_limit ? Math.min(100, (100 * dashboard.earned_this_month) / dashboard.monthly_earn_limit) : 0}%`,
                    },
                  ]}
                />
              </View>
              <View style={styles.stats}>
                <Stat value={dashboard.available_credits} label="Available credits" highlight />
                <Stat value={dashboard.successful_referrals} label="Successful referrals" />
                <Stat
                  value={`${dashboard.earned_this_month}/${dashboard.monthly_earn_limit}`}
                  label="Earned this month"
                />
                <Stat
                  value={`${dashboard.used_this_month}/${dashboard.monthly_use_limit}`}
                  label="Used this month"
                />
              </View>
              {dashboard.pending_referrals > 0 && (
                <Text style={styles.hint}>
                  {dashboard.pending_referrals === 1
                    ? '1 friend has signed up and still needs to verify.'
                    : `${dashboard.pending_referrals} friends have signed up and still need to verify.`}
                </Text>
              )}
            </View>

            <View style={styles.rules}>
              <Text style={styles.rulesTitle}>How it works</Text>
              <Rule text="Share your link. Your friend signs up with your code and verifies their email address and phone number." />
              <Rule
                text={`You get one free contact credit per friend, up to ${dashboard.monthly_earn_limit} every month. You can use up to ${dashboard.monthly_use_limit} credits a month.`}
              />
              <Rule
                text={`A credit covers the contact fee of a task up to ${formatPrice(dashboard.max_contact_fee_cents)}. Credits can't be exchanged for money.`}
              />
              <Rule
                text={
                  dashboard.credit_expiry_days
                    ? `Unused credits expire ${dashboard.credit_expiry_days} days after you earn them.`
                    : 'Unused credits stay in your account.'
                }
              />
            </View>
          </ScrollView>
          <View style={[styles.footer, { paddingBottom: 12 + insets.bottom }]}>
            <Pressable
              accessibilityRole="button"
              onPress={() => shareInvite(dashboard.referral_code)}
              style={({ pressed }) => [styles.share, pressed && styles.pressed]}
            >
              <Ionicons name="share-social" size={20} color={colors.primaryText} />
              <Text style={styles.shareText}>Share & Earn</Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

function CopyButton({
  copied,
  label,
  onPress,
}: {
  copied: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.copy, pressed && styles.pressed]}
    >
      <Ionicons name={copied ? 'checkmark' : 'copy-outline'} size={16} color={colors.primary} />
      <Text style={styles.copyText}>{copied ? 'Copied' : 'Copy'}</Text>
    </Pressable>
  );
}

function Stat({
  value,
  label,
  highlight,
}: {
  value: number | string;
  label: string;
  highlight?: boolean;
}) {
  return (
    <View style={[styles.stat, highlight && styles.statHighlight]}>
      <Text style={[styles.statValue, highlight && styles.statValueHighlight]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Rule({ text }: { text: string }) {
  return (
    <View style={styles.rule}>
      <Ionicons name="checkmark-circle" size={16} color={colors.primary} />
      <Text style={styles.ruleText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.screen,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  content: {
    paddingBottom: 24,
  },
  hero: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 22,
    alignItems: 'center',
    backgroundColor: colors.header,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  heroTitle: {
    marginTop: 12,
    fontFamily: fonts.title,
    fontSize: 19,
    lineHeight: 25,
    color: colors.headerText,
    textAlign: 'center',
  },
  heroText: {
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.authTextSoft,
    textAlign: 'center',
  },
  banner: {
    marginHorizontal: 14,
    marginTop: 12,
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    borderRadius: 8,
    backgroundColor: '#FDEBE1',
  },
  bannerText: {
    flex: 1,
    gap: 4,
  },
  bannerTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.ink,
  },
  card: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 8,
    backgroundColor: colors.surface,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.muted,
  },
  linkLabel: {
    marginTop: 6,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  code: {
    fontFamily: fonts.title,
    fontSize: 30,
    letterSpacing: 4,
    color: colors.ink,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 12,
    paddingRight: 6,
    height: 44,
    borderRadius: 6,
    backgroundColor: colors.input,
  },
  inviteLink: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  copyText: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: colors.primary,
  },
  progressText: {
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.ink,
  },
  track: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: colors.input,
  },
  fill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  stats: {
    marginTop: 6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stat: {
    flexBasis: '47%',
    flexGrow: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: colors.input,
  },
  statHighlight: {
    backgroundColor: colors.primarySoft,
  },
  statValue: {
    fontFamily: fonts.title,
    fontSize: 22,
    color: colors.ink,
  },
  statValueHighlight: {
    color: colors.primary,
  },
  statLabel: {
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.inkSoft,
  },
  rules: {
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 16,
    gap: 10,
    backgroundColor: colors.surface,
  },
  rulesTitle: {
    fontFamily: fonts.title,
    fontSize: 15,
    color: colors.ink,
  },
  rule: {
    flexDirection: 'row',
    gap: 8,
  },
  ruleText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.inkSoft,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    color: colors.inkSoft,
  },
  link: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: colors.primary,
  },
  footer: {
    paddingHorizontal: 14,
    paddingTop: 12,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  share: {
    height: 50,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.price,
  },
  shareText: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.primaryText,
  },
  pressed: {
    opacity: 0.85,
  },
});
