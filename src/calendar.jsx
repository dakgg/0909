import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { calendarDays, calendarEvents, formatSchedule, moveCalendarDate } from './deal-model.mjs';
import { Button, Heading, Icon, Muted, colors } from './ui.jsx';

const weekdays = ['일', '월', '화', '수', '목', '금', '토'];

function Mark({ close, selected }) {
  return <View style={[styles.mark, close && styles.close, selected && (close ? styles.selectedClose : styles.selectedOpen)]} />;
}

export function Calendar({ saved, today, selected, setSelected, collapsed, setCollapsed, renderDeals, disabled }) {
  const month = selected.slice(0, 7);
  const renderDay = (date, index) => {
    if (!date) return <View key={`empty-${index}`} style={styles.day} />;
    const events = saved.flatMap((deal) => calendarEvents(deal, date));
    const opens = events.filter((event) => event === '오픈').length;
    const closes = events.length - opens;
    const current = date === selected;
    return (
      <Pressable
        key={date}
        accessibilityRole="button"
        accessibilityLabel={`${formatSchedule(date, '', true)}, 오픈 ${opens}건, 마감 ${closes}건`}
        accessibilityState={{ selected: current }}
        aria-current={date === today ? 'date' : undefined}
        aria-pressed={current}
        onPress={() => setSelected(date)}
        style={[styles.day, date === today && styles.todayDay, current && styles.selectedDay]}
      >
        <Text style={[styles.dayText, !date.startsWith(month) && styles.otherMonth, current && styles.selectedText]}>
          {Number(date.slice(-2))}
        </Text>
        <View style={styles.marks}>
          {opens > 0 && <Mark selected={current} />}
          {closes > 0 && <Mark close selected={current} />}
        </View>
      </Pressable>
    );
  };

  const deals = saved.filter((deal) => calendarEvents(deal, selected).length > 0);
  return (
    <>
      <View style={styles.calendar}>
        <View style={styles.monthBar}>
          <Button label="‹" accessibilityLabel={collapsed ? '이전 주' : '이전 달'} variant="text" style={styles.arrow}
            textStyle={styles.arrowText} onPress={() => setSelected(moveCalendarDate(selected, collapsed, -1))} />
          <Text accessibilityLiveRegion="polite" style={styles.monthLabel}>
            {month.slice(0, 4)}년 {Number(month.slice(5))}월
          </Text>
          <Button label="›" accessibilityLabel={collapsed ? '다음 주' : '다음 달'} variant="text" style={styles.arrow}
            textStyle={styles.arrowText} onPress={() => setSelected(moveCalendarDate(selected, collapsed, 1))} />
          <Button label="오늘" style={styles.today} onPress={() => setSelected(today)} />
        </View>
        <View style={styles.week} aria-hidden>
          {weekdays.map((day) => <Muted key={day} style={styles.weekday}>{day}</Muted>)}
        </View>
        {calendarDays(selected, collapsed).map((week, index) => (
          <View key={`${month}-${index}`} style={styles.week}>{week.map(renderDay)}</View>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: !collapsed, disabled }}
          disabled={disabled}
          onPress={() => setCollapsed(!collapsed)}
          style={styles.collapse}
        >
          <Muted style={styles.collapseText}>{collapsed ? '한 달 펼쳐 보기' : '한 주로 접기'}</Muted>
          <Icon name={collapsed ? 'down' : 'up'} color={colors.muted} size={18} />
        </Pressable>
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}><Mark /><Muted>오픈</Muted></View>
        <View style={styles.legendItem}><Mark close /><Muted>마감</Muted></View>
      </View>
      <Heading>{formatSchedule(selected, '', true)}</Heading>
      {renderDeals(deals, selected)}
    </>
  );
}

const styles = StyleSheet.create({
  calendar: { borderWidth: 1, borderColor: colors.line, borderRadius: 15, padding: 9 },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 4, marginBottom: 5 },
  monthLabel: { color: colors.ink, fontSize: 18, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  arrow: { minWidth: 36, paddingHorizontal: 6 },
  arrowText: { color: colors.ink, fontSize: 20 },
  today: { minHeight: 36, marginLeft: 4, paddingHorizontal: 14, borderColor: '#b9cfc0', borderRadius: 999 },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, paddingBottom: 7, textAlign: 'center', fontSize: 12 },
  day: { flex: 1, minWidth: 0, minHeight: 45, borderRadius: 9, alignItems: 'center', justifyContent: 'center', gap: 3 },
  todayDay: { borderWidth: 1, borderColor: '#a3b9ab' },
  selectedDay: { backgroundColor: colors.green, borderColor: colors.green },
  dayText: { color: colors.ink, fontSize: 14 },
  otherMonth: { color: '#76877d' },
  selectedText: { color: colors.surface, fontWeight: '700' },
  marks: { minHeight: 6, flexDirection: 'row', gap: 4 },
  mark: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#35735b' },
  close: { backgroundColor: colors.clay, borderRadius: 1 },
  selectedOpen: { backgroundColor: '#baf2cd' },
  selectedClose: { backgroundColor: '#ffc3a6' },
  collapse: {
    flexDirection: 'row', minHeight: 40, alignItems: 'center', justifyContent: 'center', gap: 4,
    marginTop: 4, borderTopWidth: 1, borderTopColor: colors.line,
  },
  collapseText: { fontSize: 13, fontWeight: '700' },
  legend: { flexDirection: 'row', marginTop: 10, marginBottom: 18, marginHorizontal: 2, gap: 15 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
});
